import { toCanonicalRj, toNumericId, toRequestCode } from '../core/rj';
import { settings } from '../core/settings';
import { gmGetJson } from './http';

export type AsmrStatus = 'found' | 'not-found' | 'loading' | 'error';

export interface AsmrProbeResult {
  rj?: string
  status: AsmrStatus
  workUrl: string
}

interface AsmrSearchResponse {
  works?: Array<{ id?: number }>
}

const asmrCache = new Map<string, AsmrProbeResult>();

/**
 * Probe ASMR.one using the selected/active RJ of the current DLsite page.
 */
export async function probeAsmrOne(rawRj: string): Promise<AsmrProbeResult> {
  const mirror = settings.asmrMirror || 'api.asmr-200.com';
  const canonicalRj = toCanonicalRj(rawRj);
  const reqCode = toRequestCode(rawRj);
  const numericId = toNumericId(rawRj);
  const fallbackUrl = `https://www.asmr.one/work/${reqCode}`;
  const cacheKey = `${mirror}|${canonicalRj}`;

  const cached = asmrCache.get(cacheKey);
  if (cached)
    return cached;

  try {
    const { data } = await gmGetJson<AsmrSearchResponse>(
      `https://${mirror}/api/search/${encodeURIComponent(reqCode)}`,
      { timeoutMs: 6000 },
    );

    const hit = data?.works?.[0];
    if (hit && hit.id) {
      const result: AsmrProbeResult = {
        rj: canonicalRj,
        status: 'found',
        workUrl: `https://www.asmr.one/work/RJ${String(hit.id).padStart(
          String(hit.id).length <= 6
            ? 6
            : 8,
          '0',
        )}`,
      };
      asmrCache.set(cacheKey, result);
      return result;
    }

    // Fallback check on workInfo for api.asmr.one
    if (mirror === 'api.asmr.one') {
      const info = await gmGetJson<{ id?: number }>(
        `https://api.asmr.one/api/workInfo/${numericId}`,
        { timeoutMs: 6000 },
      );
      if (info.data?.id) {
        const result: AsmrProbeResult = {
          rj: canonicalRj,
          status: 'found',
          workUrl: fallbackUrl,
        };
        asmrCache.set(cacheKey, result);
        return result;
      }
    }

    const notFound: AsmrProbeResult = {
      rj: canonicalRj,
      status: 'not-found',
      workUrl: fallbackUrl,
    };
    asmrCache.set(cacheKey, notFound);
    return notFound;
  }
  catch {
    return { rj: canonicalRj, status: 'error', workUrl: fallbackUrl };
  }
}

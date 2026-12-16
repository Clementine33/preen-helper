import { isValidRj, toCanonicalRj } from '../core/rj';
import { getNormalizedBaseUrl, settings } from '../core/settings';
import { gmGetJson, HttpError } from './http';

export type PreenStatus = 'held' | 'chain-held' | 'uncollected' | 'offline';

export interface PreenWorkSummary {
  rj: string
  title: string
  cover_url: string
  circle: string
  language?: string | null
  release_date: string
  rating: number | null
  favorite: boolean
  copy_count: number
  user_tags?: Array<{ id: string, name: string }>
  listening?: {
    state: string
    track_index: number
    track_count: number
  } | null
  local_cover?: {
    copy_id: string
    rel_path: string
    version: number
    thumb_v: number
  } | null
}

export interface PreenWorkCopy {
  copy_id: string
  library_id: string
  rel_path: string
  dir_id?: string
}

export interface PreenLibrarySummary {
  id: string
  name: string
  root_path?: string
}

export interface PreenProbeResult {
  status: PreenStatus
  canonicalRj: string
  exactWork: PreenWorkSummary | null
  chainHeldRj: string | null
  chainWorks: PreenWorkSummary[]
  rating: number | null
  favorite: boolean
  listeningState: string | null
  libraryName?: string | null
}

const LIBRARIES_CACHE_TTL_MS = 5 * 60 * 1000;

let librariesCache: {
  cacheKey: string
  fetchedAt: number
  byId: Map<string, string>
} | null = null;
let librariesInFlight: Promise<Map<string, string>> | null = null;
let librariesInFlightKey = '';

// Base URL + token that failed to connect; its lookups are skipped until a page reload or a successful health check.
let offlineKey: string | null = null;

function buildLibrariesCacheKey(): string {
  return `${getNormalizedBaseUrl()}|${settings.preenToken.trim()}`;
}

export async function fetchPreenLibrariesMap(
  forceRefresh = false,
): Promise<Map<string, string>> {
  const baseUrl = getNormalizedBaseUrl();
  const cacheKey = buildLibrariesCacheKey();

  if (
    !forceRefresh
    && librariesCache
    && librariesCache.cacheKey === cacheKey
    && Date.now() - librariesCache.fetchedAt < LIBRARIES_CACHE_TTL_MS
  ) {
    return librariesCache.byId;
  }

  if (!forceRefresh && librariesInFlight && librariesInFlightKey === cacheKey) {
    return librariesInFlight;
  }

  const req = (async () => {
    try {
      const { data } = await gmGetJson<{ libraries: PreenLibrarySummary[] }>(
        `${baseUrl}/api/v1/libraries`,
        {
          headers: buildAuthHeaders(),
          timeoutMs: 4000,
          skipQueue: true,
        },
      );
      const byId = new Map<string, string>();
      for (const lib of data?.libraries ?? []) {
        if (!lib?.id)
          continue;
        const displayName = lib.name?.trim()
          || lib.root_path?.split(/[\\/]/).filter(Boolean).pop()
          || lib.id;
        byId.set(lib.id, displayName);
      }
      librariesCache = {
        cacheKey,
        fetchedAt: Date.now(),
        byId,
      };
      return byId;
    }
    catch {
      return new Map<string, string>();
    }
  })();

  librariesInFlight = req;
  librariesInFlightKey = cacheKey;
  try {
    return await req;
  }
  finally {
    if (librariesInFlight === req) {
      librariesInFlight = null;
      librariesInFlightKey = '';
    }
  }
}

export async function resolvePreenLibraryName(
  libraryId?: string | null,
): Promise<string | null> {
  if (!libraryId)
    return null;
  const cacheKey = buildLibrariesCacheKey();
  const hadWarmCache = Boolean(
    librariesCache
    && librariesCache.cacheKey === cacheKey
    && Date.now() - librariesCache.fetchedAt < LIBRARIES_CACHE_TTL_MS,
  );
  let map = await fetchPreenLibrariesMap(false);
  let name = map.get(libraryId);
  if (!name && hadWarmCache) {
    map = await fetchPreenLibrariesMap(true);
    name = map.get(libraryId);
  }
  return name ?? null;
}

function buildAuthHeaders(): Record<string, string> {
  const token = settings.preenToken.trim();
  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

export async function checkPreenHealth(): Promise<{
  ok: boolean
  version?: string
  error?: string
}> {
  librariesCache = null;
  const baseUrl = getNormalizedBaseUrl();
  try {
    const { data } = await gmGetJson<{ ok: boolean, version?: string }>(
      `${baseUrl}/api/v1/health`,
      {
        headers: buildAuthHeaders(),
        timeoutMs: 4000,
        skipQueue: true,
      },
    );
    if (data?.ok)
      offlineKey = null;
    return data ?? { ok: false, error: '空响应' };
  }
  catch (err) {
    const msg = err instanceof Error
      ? err.message
      : '连接失败';
    return { ok: false, error: msg };
  }
}

/**
 * Probe Preen via GET /api/v1/works?q={canonicalRj} (Chain Lookup).
 */
export async function probePreenWork(rawRj: string): Promise<PreenProbeResult> {
  const canonicalRj = toCanonicalRj(rawRj);
  const baseUrl = getNormalizedBaseUrl();
  const connectionKey = buildLibrariesCacheKey();
  const offlineResult: PreenProbeResult = {
    status: 'offline',
    canonicalRj,
    exactWork: null,
    chainHeldRj: null,
    chainWorks: [],
    rating: null,
    favorite: false,
    listeningState: null,
  };
  if (offlineKey === connectionKey)
    return offlineResult;

  try {
    const { data } = await gmGetJson<{ works: PreenWorkSummary[], total: number }>(
      `${baseUrl}/api/v1/works?q=${encodeURIComponent(canonicalRj)}&limit=20`,
      {
        headers: buildAuthHeaders(),
        timeoutMs: 5000,
        skipQueue: true,
      },
    );

    const ALLOWED_CHAIN_LANGS = new Set(['JPN', 'CHI_HANS', 'CHI_HANT']);
    const works = data?.works ?? [];
    const exact = works.find(w => w.rj.toUpperCase() === canonicalRj) ?? null;
    const heldOthers = works.filter((w) => {
      if (w.rj.toUpperCase() === canonicalRj || w.copy_count <= 0)
        return false;
      if (w.language && !ALLOWED_CHAIN_LANGS.has(w.language.toUpperCase()))
        return false;
      return true;
    });
    const heldOther = heldOthers[0] ?? null;

    if (exact && exact.copy_count > 0) {
      return {
        status: 'held',
        canonicalRj,
        exactWork: exact,
        chainHeldRj: heldOther?.rj ?? null,
        chainWorks: heldOthers,
        rating: exact.rating,
        favorite: exact.favorite,
        listeningState: exact.listening?.state ?? null,
      };
    }

    if (heldOther) {
      return {
        status: 'chain-held',
        canonicalRj,
        exactWork: exact,
        chainHeldRj: heldOther.rj,
        chainWorks: heldOthers,
        rating: exact?.rating ?? heldOther.rating,
        favorite: exact?.favorite ?? heldOther.favorite,
        listeningState: exact?.listening?.state ?? heldOther.listening?.state ?? null,
      };
    }

    return {
      status: 'uncollected',
      canonicalRj,
      exactWork: exact,
      chainHeldRj: null,
      chainWorks: [],
      rating: exact?.rating ?? null,
      favorite: exact?.favorite ?? false,
      listeningState: exact?.listening?.state ?? null,
    };
  }
  catch (err) {
    // Status 0 = refused or timed out; HTTP errors mean Preen is reachable, so keep retrying those.
    if (err instanceof HttpError && err.status === 0)
      offlineKey = connectionKey;
    return offlineResult;
  }
}

/**
 * Fallback chain probe using related edition RJs (e.g. from DLsite language_editions)
 * when Preen's own Chain Lookup returns uncollected (e.g. unlinked Japanese original).
 */
export async function probePreenRelatedEditions(
  baseResult: PreenProbeResult,
  relatedRjs: string[],
): Promise<PreenProbeResult> {
  if (baseResult.status !== 'uncollected' || relatedRjs.length === 0) {
    return baseResult;
  }

  const seen = new Set<string>([baseResult.canonicalRj]);
  const candidates: string[] = [];
  for (const r of relatedRjs) {
    if (!isValidRj(r))
      continue;
    const c = toCanonicalRj(r);
    if (!seen.has(c)) {
      seen.add(c);
      candidates.push(c);
    }
  }
  if (candidates.length === 0)
    return baseResult;

  const subResults = await Promise.all(
    candidates.slice(0, 6).map(c => probePreenWork(c)),
  );

  const heldMap = new Map<string, PreenWorkSummary>();
  for (const res of subResults) {
    if (res.exactWork && res.exactWork.copy_count > 0) {
      heldMap.set(res.exactWork.rj.toUpperCase(), res.exactWork);
    }
    for (const cw of res.chainWorks) {
      if (cw.copy_count > 0) {
        heldMap.set(cw.rj.toUpperCase(), cw);
      }
    }
  }

  const chainWorks = Array.from(heldMap.values());
  if (chainWorks.length === 0)
    return baseResult;

  const first = chainWorks[0];
  return {
    ...baseResult,
    status: 'chain-held',
    chainHeldRj: first.rj,
    chainWorks,
    rating: baseResult.rating ?? first.rating,
    favorite: baseResult.favorite || first.favorite,
    listeningState: baseResult.listeningState ?? first.listening?.state ?? null,
  };
}

export interface PreenDlsiteProxyDto extends Pick<PreenWorkDetail, 'language' | 'relation' | 'edition_tree'> {
  title: string
  circle: string | null
  release_date: string | null
  cover_url: string | null
  voice_actors: Array<{ name: string }>
  source_tags: Array<{ name: string }>
}

/**
 * L2 lookup: Preen's Source Preview of a DLsite number.
 * Returns null on any failure, including older Preen versions without the route.
 */
export async function fetchPreenDlsiteProxy(
  rawRj: string,
): Promise<PreenDlsiteProxyDto | null> {
  const canonicalRj = toCanonicalRj(rawRj);
  const baseUrl = getNormalizedBaseUrl();
  try {
    const { data } = await gmGetJson<PreenDlsiteProxyDto>(
      `${baseUrl}/api/v1/dlsite/${encodeURIComponent(canonicalRj)}`,
      {
        headers: buildAuthHeaders(),
        timeoutMs: 6000,
        // Preen may take 5s and limits its own fetches; don't hold a shared slot that long.
        skipQueue: true,
      },
    );
    return data;
  }
  catch {
    return null;
  }
}

export interface PreenTreeNode {
  rj: string
  role: string
  is_work: boolean
  held: boolean
  language?: string | null
}

export interface PreenEditionSlot {
  language: string
  label?: string | null
  held: boolean
  root: PreenTreeNode
  translations: PreenTreeNode[]
}

export interface PreenWorkDetail extends PreenWorkSummary {
  relation?: {
    role?: string | null
    original_rj?: string | null
    parent_rj?: string | null
  }
  relation_nodes?: PreenTreeNode[]
  edition_tree?: PreenEditionSlot[]
  copies?: PreenWorkCopy[]
}

export async function fetchPreenWorkDetail(
  rawRj: string,
): Promise<PreenWorkDetail | null> {
  const canonicalRj = toCanonicalRj(rawRj);
  const baseUrl = getNormalizedBaseUrl();
  try {
    const { data } = await gmGetJson<PreenWorkDetail>(
      `${baseUrl}/api/v1/works/${encodeURIComponent(canonicalRj)}`,
      {
        headers: buildAuthHeaders(),
        timeoutMs: 4000,
        skipQueue: true,
      },
    );
    return data;
  }
  catch {
    return null;
  }
}

export async function resolveFirstLibraryNameFromDetail(
  detail?: PreenWorkDetail | null,
): Promise<string | null> {
  const firstCopyLibId = detail?.copies?.find(c => Boolean(c.library_id))?.library_id;
  return resolvePreenLibraryName(firstCopyLibId);
}

export async function resolveWorkFirstLibraryName(
  rawRj: string,
): Promise<string | null> {
  const [detail] = await Promise.all([
    fetchPreenWorkDetail(rawRj),
    fetchPreenLibrariesMap(),
  ]);
  return resolveFirstLibraryNameFromDetail(detail);
}

export function buildPreenWorkWebUrl(rawRj: string): string {
  const canonicalRj = toCanonicalRj(rawRj);
  return `${getNormalizedBaseUrl()}/works/${canonicalRj}`;
}

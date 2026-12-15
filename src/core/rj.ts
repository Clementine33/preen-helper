/**
 * Canonical Work Number (RJ) utilities and site-context detection.
 * Only 6- or 8-digit RJ codes are supported (matching Preen's domain model).
 */

export type SiteContext = 'dlsite-work' | 'south-plus' | 'other';

export interface DlsiteUrlInfo {
  floor: string
  pathRj: string
  translationRj: string
  activeRj: string
}

export const RJ_STRICT_REGEX = /\b(RJ(?:\d{8}|\d{6}))\b/gi;
export const RJ_SINGLE_REGEX = /^RJ(?:\d{8}|\d{6})$/i;

export const DEFAULT_SOUTH_PLUS_MIRRORS = [
  'east-plus.net',
  'south-plus.net',
  'white-plus.net',
  'north-plus.net',
  'level-plus.net',
  'soul-plus.net',
  'snow-plus.net',
  'spring-plus.net',
  'summer-plus.net',
] as const;

export const ASMR_MIRRORS = ['api.asmr-200.com', 'api.asmr.one'] as const;

/** Normalize a 6- or 8-digit RJ code to Preen's canonical 8-digit format (RJ00123456). */
export function toCanonicalRj(raw: string): string {
  const cleaned = raw.trim().toUpperCase();
  if (!RJ_SINGLE_REGEX.test(cleaned)) {
    throw new Error(`Invalid RJ code: ${raw}`);
  }
  const digits = cleaned.slice(2).padStart(8, '0');
  return `RJ${digits}`;
}

/** Format an RJ code for DLsite APIs (6-digit padded if <=6 significant digits, else 8-digit). */
export function toRequestCode(raw: string): string {
  const canonical = toCanonicalRj(raw);
  const significant = canonical.slice(2).replace(/^0+/, '') || '0';
  if (significant.length <= 6) {
    return `RJ${significant.padStart(6, '0')}`;
  }
  return canonical;
}

/** Strip RJ prefix and all leading zeros for ASMR.one workInfo URLs. */
export function toNumericId(raw: string): string {
  const canonical = toCanonicalRj(raw);
  return canonical.slice(2).replace(/^0+/, '') || '0';
}

export function isValidRj(raw: string): boolean {
  return RJ_SINGLE_REGEX.test(raw.trim());
}

export function detectSiteContext(hostname = window.location.hostname, href = window.location.href): SiteContext {
  const host = hostname.toLowerCase();
  if (host === 'dlsite.com' || host.endsWith('.dlsite.com')) {
    if (/(?:\/product_id\/|translation=)RJ(?:\d{8}|\d{6})/i.test(href)) {
      return 'dlsite-work';
    }
    return 'other';
  }
  if (
    /(?:east|south|white|north|level|soul|snow|spring|summer)-plus\.net$/i.test(host)
  ) {
    return 'south-plus';
  }
  return 'other';
}

/**
 * Resolve floor, path RJ, optional ?translation= RJ, and Active RJ.
 * For translation URLs (/:rjid?translation=:id), Active RJ is the second ID.
 */
export function resolveActiveRjFromUrl(href = window.location.href): DlsiteUrlInfo | null {
  let url: URL;
  try {
    url = new URL(href);
  }
  catch {
    return null;
  }

  const floorMatch = url.pathname.match(/^\/([^/]+)\//);
  const floor = floorMatch ? floorMatch[1] : 'maniax';

  const pathMatch = url.pathname.match(/\/product_id\/(RJ(?:\d{8}|\d{6}))/i);
  const pathRj = pathMatch
    ? pathMatch[1].toUpperCase()
    : '';

  const transParam = (url.searchParams.get('translation') || '').trim().toUpperCase();
  const translationRj = RJ_SINGLE_REGEX.test(transParam)
    ? transParam
    : '';

  const activeRj = translationRj || pathRj;
  if (!activeRj)
    return null;

  return {
    floor,
    pathRj: pathRj || activeRj,
    translationRj,
    activeRj,
  };
}

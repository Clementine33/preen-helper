import type { PreenProbeResult, PreenWorkDetail } from './preen';
import { PersistentLruCache } from '../core/cache';
import { isValidRj, toCanonicalRj, toRequestCode } from '../core/rj';
import { getNormalizedBaseUrl } from '../core/settings';
import { gmGetJson, HttpError } from './http';
import {
  fetchPreenDlsiteProxy,
  fetchPreenLibrariesMap,
  fetchPreenWorkDetail,
  probePreenRelatedEditions,
  probePreenWork,
  resolveFirstLibraryNameFromDetail,
  resolveWorkFirstLibraryName,
} from './preen';

export interface WorkChainNode {
  rj: string
  roleLabel: string
  isCurrent: boolean
  held: boolean
}

export interface DlsiteSearchTarget {
  rj: string
  role: 'parent' | 'child'
  badge: string
  translator?: string
  isCurrent: boolean
}

export interface DlsiteEditionChild {
  rj: string
  translator?: string
}

export interface DlsiteEditionGroup {
  parentRj: string
  children: DlsiteEditionChild[]
}

export interface WorkPreviewMeta {
  rawRj: string
  canonicalRj: string
  title: string
  circle: string
  releaseDate: string
  cvs: string[]
  tags: string[]
  coverUrl: string
  relatedRjs?: string[]
  chainNodes?: WorkChainNode[]
  source: 'preen' | 'preen-proxy' | 'dlsite' | 'none'
  notFound?: boolean
  cloudflareBlocked?: boolean
  errorDetail?: string
}

export interface ResolvedWorkPreview {
  meta: WorkPreviewMeta
  preen: PreenProbeResult
}

interface DlsiteEditionItem {
  workno?: string
  lang?: string
  label?: string
  display_order?: number
}

interface DlsiteProductJsonItem {
  workno?: string
  work_name?: string
  maker_name?: string
  regist_date?: string
  options?: string
  translation_info?: {
    is_original?: boolean
    is_parent?: boolean
    is_child?: boolean
    lang?: string
    original_workno?: string
    parent_workno?: string
    child_worknos?: string[]
  }
  language_editions?: DlsiteEditionItem[] | Record<string, DlsiteEditionItem>
  image_main?: { url?: string }
  image_thumb?: string
  image_thumb_touch?: string
  creaters?: {
    voice_by?: Array<{ name?: string }>
  }
  genres?: Array<{ name?: string }>
}

const LANG_LABEL_MAP: Record<string, string> = {
  JPN: '原作',
  CHI_HANS: '简中',
  CHI_HANT: '繁中',
};

const ALLOWED_ZH_LANGS = new Set(['CHI_HANS', 'CHI_HANT']);

function formatLangOrRole(lang?: string | null, role?: string | null, fallback?: string | null): string {
  if (role === 'original')
    return '原作';
  if (lang && LANG_LABEL_MAP[lang.toUpperCase()])
    return LANG_LABEL_MAP[lang.toUpperCase()];
  if (role === 'parent')
    return '父级';
  if (role === 'child')
    return '子版';
  if (role === 'edition_page')
    return '版本';
  if (role === 'translation')
    return '翻译';
  return fallback || '关联';
}

function getEditionList(item: DlsiteProductJsonItem): DlsiteEditionItem[] {
  const eds = item.language_editions;
  if (Array.isArray(eds))
    return eds;
  if (eds && typeof eds === 'object')
    return Object.values(eds);
  return [];
}

function buildGreedyChainFromDlsiteItem(
  item: DlsiteProductJsonItem,
  selfCanonicalRj: string,
  resolvedParentOriginalRj?: string,
): { chainNodes: WorkChainNode[], relatedRjs: string[] } {
  const nodes = new Map<string, WorkChainNode>();
  const related = new Set<string>();

  const upsert = (code: string | undefined | null, roleLabel: string, trackRelated = true) => {
    if (!code)
      return;
    const upper = code.trim().toUpperCase();
    if (!isValidRj(upper))
      return;
    const canonical = toCanonicalRj(upper);
    if (trackRelated && canonical !== selfCanonicalRj)
      related.add(canonical);
    if (nodes.has(canonical))
      return;
    nodes.set(canonical, {
      rj: canonical,
      roleLabel,
      isCurrent: canonical === selfCanonicalRj,
      held: false,
    });
  };

  const ti = item.translation_info;
  const edList = getEditionList(item);
  const selfLang = ti?.lang?.toUpperCase() || '';

  const origCode = ti?.original_workno
    || edList.find(e => e?.lang?.toUpperCase() === 'JPN')?.workno;
  const parentCode = ti?.parent_workno;

  const isOriginal = Boolean(ti?.is_original) || selfLang === 'JPN';
  const isChild = !isOriginal && Boolean(
    ti?.is_child
    || (parentCode
      && toCanonicalRj(parentCode) !== selfCanonicalRj
      && (!origCode || toCanonicalRj(parentCode) !== toCanonicalRj(origCode))),
  );

  if (isOriginal) {
    // A: 原作 -> 只显示 A + 简中/繁中父级版本 (B1, B2)
    upsert(selfCanonicalRj, '原作', false);
    for (const e of edList) {
      const lang = e?.lang?.toUpperCase() || '';
      if (ALLOWED_ZH_LANGS.has(lang)) {
        upsert(e?.workno, LANG_LABEL_MAP[lang]);
      }
    }
  }
  else if (isChild) {
    // C1 -> 只向上搜索 B1 -> A
    const topOrig = origCode || resolvedParentOriginalRj;
    upsert(topOrig, '原作');
    upsert(parentCode, '父级');
    upsert(selfCanonicalRj, formatLangOrRole(selfLang, 'translation', '翻译'), false);
  }
  else {
    // B1 (版本页/父级) -> 只向上搜索 A
    upsert(origCode, '原作');
    const bLabel = ALLOWED_ZH_LANGS.has(selfLang)
      ? LANG_LABEL_MAP[selfLang]
      : '版本';
    upsert(selfCanonicalRj, bLabel, false);
  }

  return {
    chainNodes: Array.from(nodes.values()),
    relatedRjs: Array.from(related),
  };
}

const TRAD_WORK_HINT_RE = /繁体中文|繁體中文|繁体|繁體/;

function isTraditionalChineseWork(item: DlsiteProductJsonItem): boolean {
  if (item.translation_info?.lang?.toUpperCase() === 'CHI_HANT')
    return true;
  if (item.options && /\bCHI_HANT\b/i.test(item.options))
    return true;
  if (item.work_name && TRAD_WORK_HINT_RE.test(item.work_name))
    return true;
  return false;
}

async function queryProductJson(
  reqCode: string,
  locale: 'zh_CN' | 'zh_TW' | 'ja_JP',
): Promise<DlsiteProductJsonItem | undefined> {
  const { data } = await gmGetJson<DlsiteProductJsonItem[]>(
    `https://www.dlsite.com/maniax/api/=/product.json?workno=${encodeURIComponent(reqCode)}&locale=${locale}`,
  );
  return Array.isArray(data)
    ? data[0]
    : undefined;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const FIFTEEN_MIN_MS = 15 * 60 * 1000;

const previewCache = new PersistentLruCache<WorkPreviewMeta>(
  'preen_helper_preview_cache_v4',
  200,
);

async function resolveOriginalCircle(
  item: DlsiteProductJsonItem,
  canonicalRj: string,
  resolvedParentOrig?: string,
): Promise<string> {
  const fallback = item.maker_name || '—';
  const isOriginal = Boolean(item.translation_info?.is_original)
    || item.translation_info?.lang?.toUpperCase() === 'JPN';
  if (isOriginal)
    return fallback;

  const origCode = item.translation_info?.original_workno
    || resolvedParentOrig
    || getEditionList(item).find(e => e?.lang?.toUpperCase() === 'JPN')?.workno;
  if (!origCode || !isValidRj(origCode))
    return fallback;

  const origCanonical = toCanonicalRj(origCode);
  if (origCanonical === canonicalRj)
    return fallback;

  const cachedOrig = previewCache.get(origCanonical);
  if (cachedOrig && cachedOrig.circle && cachedOrig.circle !== '—')
    return cachedOrig.circle;

  try {
    const origItem = await queryProductJson(toRequestCode(origCode), 'ja_JP');
    return origItem?.maker_name || fallback;
  }
  catch {
    return fallback;
  }
}

function normalizeImageUrl(url?: string): string {
  if (!url)
    return '';
  if (url.startsWith('//'))
    return `https:${url}`;
  return url;
}

function toDlsiteThumb360(url?: string): string {
  const normalized = normalizeImageUrl(url);
  if (!normalized)
    return '';
  return normalized.replace(
    /^https:\/\/img\.dlsite\.jp\/modpub\/(images2\/.+_img_main)\.jpg$/i,
    'https://img.dlsite.jp/resize/$1_360x360.jpg',
  );
}

async function queryProductAjaxFallback(
  reqCode: string,
  locale: 'zh_CN' | 'zh_TW',
): Promise<WorkPreviewMeta | null> {
  try {
    const { data } = await gmGetJson<
      Record<
        string,
        {
          work_name?: string
          maker_name?: string
          regist_date?: string
          work_image?: string
        }
      >
    >(
      `https://www.dlsite.com/maniax/product/info/ajax?product_id=${encodeURIComponent(reqCode)}&cdn_cache_min=1&locale=${locale}`,
    );
    const entry = data?.[reqCode] ?? (data
      ? Object.values(data)[0]
      : undefined);
    if (!entry?.work_name)
      return null;
    return {
      rawRj: reqCode,
      canonicalRj: toCanonicalRj(reqCode),
      title: entry.work_name,
      circle: entry.maker_name || '—',
      releaseDate: (entry.regist_date || '').slice(0, 10) || '—',
      cvs: [],
      tags: [],
      coverUrl: toDlsiteThumb360(entry.work_image),
      source: 'dlsite',
    };
  }
  catch {
    return null;
  }
}

/**
 * L3 fallback: single-endpoint fetch from DLsite product.json (with product/info/ajax backup).
 */
export async function fetchDlsiteStatic(rawRj: string): Promise<WorkPreviewMeta> {
  const canonicalRj = toCanonicalRj(rawRj);
  const reqCode = toRequestCode(rawRj);

  const cached = previewCache.get(canonicalRj);
  if (cached) {
    return { ...cached, rawRj };
  }

  try {
    let item = await queryProductJson(reqCode, 'zh_CN');
    if (item && isTraditionalChineseWork(item)) {
      const twItem = await queryProductJson(reqCode, 'zh_TW');
      if (twItem && twItem.work_name) {
        item = twItem;
      }
    }
    if (!item || !item.work_name) {
      const ajaxFallback = await queryProductAjaxFallback(reqCode, 'zh_CN');
      if (ajaxFallback) {
        const result = { ...ajaxFallback, rawRj };
        previewCache.set(canonicalRj, result, ONE_DAY_MS);
        return result;
      }
      const notFoundMeta: WorkPreviewMeta = {
        rawRj,
        canonicalRj,
        title: `${rawRj} (未找到)`,
        circle: '—',
        releaseDate: '—',
        cvs: [],
        tags: [],
        coverUrl: '',
        source: 'none',
        notFound: true,
      };
      previewCache.set(canonicalRj, notFoundMeta, FIFTEEN_MIN_MS);
      return notFoundMeta;
    }

    // 贪心向上补全: 若 C1 有 parent_workno (B1) 但缺 original_workno (A)，向上查 1 跳 B1 获取原作 A
    let resolvedParentOrig: string | undefined;
    const pCode = item.translation_info?.parent_workno;
    if (
      pCode
      && isValidRj(pCode)
      && !item.translation_info?.is_original
      && !item.translation_info?.original_workno
    ) {
      try {
        const parentItem = await queryProductJson(toRequestCode(pCode), 'zh_CN');
        resolvedParentOrig = parentItem?.translation_info?.original_workno;
      }
      catch {
        // Ignore parent hop failure
      }
    }

    let { chainNodes, relatedRjs } = buildGreedyChainFromDlsiteItem(
      item,
      canonicalRj,
      resolvedParentOrig,
    );

    // 悬停原作 A 时，批量校验 B1/B2 是否真实存在（单次 ajax 请求过滤幽灵/下架条目）
    const isOrig = Boolean(item.translation_info?.is_original)
      || item.translation_info?.lang?.toUpperCase() === 'JPN';
    if (isOrig && relatedRjs.length > 0) {
      const existingSet = await verifyEditionsExistBatch(relatedRjs);
      if (existingSet) {
        chainNodes = chainNodes.filter(n => n.isCurrent || existingSet.has(n.rj));
        relatedRjs = relatedRjs.filter(r => existingSet.has(r));
      }
    }

    const circle = await resolveOriginalCircle(item, canonicalRj, resolvedParentOrig);

    const meta: WorkPreviewMeta = {
      rawRj,
      canonicalRj,
      title: item.work_name,
      circle,
      releaseDate: (item.regist_date || '').slice(0, 10) || '—',
      cvs: (item.creaters?.voice_by ?? [])
        .map(v => v.name?.trim() || '')
        .filter(Boolean),
      tags: (item.genres ?? [])
        .map(g => g.name?.trim() || '')
        .filter(Boolean)
        .slice(0, 8),
      coverUrl: normalizeImageUrl(item.image_thumb_touch || item.image_thumb || item.image_main?.url),
      relatedRjs,
      chainNodes,
      source: 'dlsite',
    };

    previewCache.set(canonicalRj, meta, ONE_DAY_MS);
    return meta;
  }
  catch (err) {
    const isCf = err instanceof HttpError && err.isCloudflare;
    const detail = err instanceof Error
      ? err.message
      : String(err);
    console.warn(`[preen-helper] fetchDlsiteStatic failed for ${rawRj}:`, err);
    if (!isCf) {
      const ajaxFallback = await queryProductAjaxFallback(reqCode, 'zh_CN');
      if (ajaxFallback) {
        const result = { ...ajaxFallback, rawRj };
        previewCache.set(canonicalRj, result, ONE_DAY_MS);
        return result;
      }
    }
    return {
      rawRj,
      canonicalRj,
      title: isCf
        ? 'DLsite 需要人机验证'
        : `${rawRj} 获取失败`,
      circle: '—',
      releaseDate: '—',
      cvs: [],
      tags: [],
      coverUrl: '',
      source: 'none',
      cloudflareBlocked: isCf,
      errorDetail: detail,
    };
  }
}

interface AjaxBatchEntry {
  work_name?: string
  is_sale?: boolean
}

/**
 * Batch-verify whether candidate RJs (e.g. B1, B2) actually exist on DLsite
 * in a single product/info/ajax request. Returns null on network failure (fail-open).
 */
async function verifyEditionsExistBatch(canonicalRjs: string[]): Promise<Set<string> | null> {
  if (canonicalRjs.length === 0)
    return new Set();
  const reqPairs = canonicalRjs.map(c => ({
    canonical: c,
    req: toRequestCode(c),
  }));
  const query = reqPairs.map(p => p.req).join(',');
  try {
    const { data } = await gmGetJson<Record<string, AjaxBatchEntry>>(
      `https://www.dlsite.com/maniax/product/info/ajax?product_id=${encodeURIComponent(query)}&cdn_cache_min=1`,
    );
    if (!data || typeof data !== 'object')
      return null;
    const valid = new Set<string>();
    for (const { canonical, req } of reqPairs) {
      const entry = data[req] ?? data[canonical];
      if (entry && (entry.work_name || entry.is_sale !== undefined)) {
        valid.add(canonical);
      }
    }
    return valid;
  }
  catch {
    return null;
  }
}

function applyPreenStatusToChain(
  nodes: WorkChainNode[],
  preen: PreenProbeResult,
): WorkChainNode[] {
  const heldSet = new Set<string>();
  if (preen.exactWork && preen.exactWork.copy_count > 0)
    heldSet.add(preen.exactWork.rj.toUpperCase());
  for (const cw of preen.chainWorks) {
    if (cw.copy_count > 0)
      heldSet.add(cw.rj.toUpperCase());
  }
  return nodes.map(n => ({
    ...n,
    held: n.held || heldSet.has(n.rj.toUpperCase()),
  }));
}

function buildChainFromPreenDetail(
  detail: Pick<PreenWorkDetail, 'language' | 'relation' | 'relation_nodes' | 'edition_tree' | 'copy_count'> | null,
  selfCanonicalRj: string,
  preen: PreenProbeResult,
): WorkChainNode[] {
  if (!detail)
    return [];
  const nodes = new Map<string, WorkChainNode>();
  const addNode = (rj: string | null | undefined, roleLabel: string, held = false) => {
    if (!rj || !isValidRj(rj))
      return;
    const c = toCanonicalRj(rj);
    const prev = nodes.get(c);
    if (prev) {
      prev.held = prev.held || held;
      return;
    }
    nodes.set(c, {
      rj: c,
      roleLabel,
      isCurrent: c === selfCanonicalRj,
      held,
    });
  };

  const role = detail.relation?.role;
  const selfLang = detail.language?.toUpperCase() || '';
  const origRj = detail.relation?.original_rj;
  const parentRj = detail.relation?.parent_rj;
  const isOriginal = role === 'original' || selfLang === 'JPN';
  const isChild = !isOriginal && (
    role === 'child'
    || role === 'translation'
    || (Boolean(parentRj) && Boolean(origRj) && toCanonicalRj(parentRj!) !== toCanonicalRj(origRj!))
  );

  if (isOriginal) {
    // A: 原作 -> 只显示 A + 简中/繁中父级版本 (B1, B2)
    addNode(selfCanonicalRj, '原作', detail.copy_count > 0);
    for (const slot of detail.edition_tree ?? []) {
      const lang = slot.language.toUpperCase();
      if (ALLOWED_ZH_LANGS.has(lang) && slot.root?.rj) {
        addNode(slot.root.rj, LANG_LABEL_MAP[lang], slot.root.held);
      }
    }
  }
  else if (isChild) {
    // C1 -> 只向上显示 A -> B1 -> C1
    const origNode = detail.relation_nodes?.find(n => n.role === 'original');
    const parentNode = detail.relation_nodes?.find(n => n.rj === parentRj);
    addNode(origRj || origNode?.rj, '原作', origNode?.held ?? false);
    addNode(parentRj, '父级', parentNode?.held ?? false);
    addNode(selfCanonicalRj, formatLangOrRole(selfLang, role, '翻译'), detail.copy_count > 0);
  }
  else {
    // B1 -> 只向上显示 A -> B1
    const origNode = detail.relation_nodes?.find(n => n.role === 'original');
    const jpnSlot = detail.edition_tree?.find(s => s.language.toUpperCase() === 'JPN');
    addNode(origRj || origNode?.rj || jpnSlot?.root?.rj, '原作', origNode?.held ?? jpnSlot?.root?.held ?? false);
    const bLabel = ALLOWED_ZH_LANGS.has(selfLang)
      ? LANG_LABEL_MAP[selfLang]
      : '版本';
    addNode(selfCanonicalRj, bLabel, detail.copy_count > 0);
  }

  return applyPreenStatusToChain(Array.from(nodes.values()), preen);
}

/**
 * L2 + L3 for a work without local metadata: Preen's Source Preview, else DLsite directly.
 * The returned `preen` also counts holdings found through the work's other editions.
 */
export async function resolveUncollectedPreview(
  rawRj: string,
  preen: PreenProbeResult,
): Promise<ResolvedWorkPreview> {
  const proxyDto = preen.status === 'offline'
    ? null
    : await fetchPreenDlsiteProxy(rawRj);

  if (proxyDto?.title) {
    const canonicalRj = toCanonicalRj(rawRj);
    const treeNodes = (proxyDto.edition_tree ?? []).flatMap(s => [s.root, ...s.translations]);
    const finalPreen = await probePreenRelatedEditions(
      preen,
      treeNodes.filter(n => n.held).map(n => n.rj),
    );
    return {
      preen: finalPreen,
      meta: {
        rawRj,
        canonicalRj,
        title: proxyDto.title,
        circle: proxyDto.circle || '—',
        releaseDate: proxyDto.release_date || '—',
        cvs: proxyDto.voice_actors.map(v => v.name),
        tags: proxyDto.source_tags.map(t => t.name).slice(0, 8),
        coverUrl: toDlsiteThumb360(proxyDto.cover_url ?? undefined),
        chainNodes: buildChainFromPreenDetail(
          {
            ...proxyDto,
            relation_nodes: treeNodes,
            copy_count: preen.exactWork?.copy_count ?? 0,
          },
          canonicalRj,
          finalPreen,
        ),
        source: 'preen-proxy',
      },
    };
  }

  const meta = await fetchDlsiteStatic(rawRj);
  const finalPreen = await probePreenRelatedEditions(preen, meta.relatedRjs ?? []);
  return {
    preen: finalPreen,
    meta: {
      ...meta,
      chainNodes: applyPreenStatusToChain(meta.chainNodes ?? [], finalPreen),
    },
  };
}

/**
 * Three-tier preview resolution:
 * 1. Preen live probe (/works?q={rj}) -> if collected with local metadata
 * 2. Preen Source Preview (/dlsite/{rj}, when backend exposes it)
 * 3. DLsite single-endpoint product.json + persistent LRU cache
 */
export async function resolveWorkPreview(rawRj: string): Promise<ResolvedWorkPreview> {
  const canonicalRj = toCanonicalRj(rawRj);
  const preen = await probePreenWork(rawRj);

  if (preen.exactWork && preen.exactWork.title) {
    const w = preen.exactWork;
    const baseUrl = getNormalizedBaseUrl();
    const coverUrl = w.local_cover
      ? `${baseUrl}/api/v1/works/${canonicalRj}/copies/${w.local_cover.copy_id}/cover`
      : toDlsiteThumb360(w.cover_url);
    const shouldResolveLibrary = preen.status === 'held' || preen.status === 'chain-held';
    const [detail] = await Promise.all([
      fetchPreenWorkDetail(rawRj),
      shouldResolveLibrary
        ? fetchPreenLibrariesMap()
        : Promise.resolve(null),
    ]);
    let libraryName = shouldResolveLibrary
      ? await resolveFirstLibraryNameFromDetail(detail)
      : null;
    if (!libraryName && preen.status === 'chain-held' && preen.chainHeldRj) {
      libraryName = await resolveWorkFirstLibraryName(preen.chainHeldRj);
    }

    let chainNodes = buildChainFromPreenDetail(detail, canonicalRj, preen);
    const unheldCandidates = chainNodes.filter(n => !n.isCurrent && !n.held).map(n => n.rj);
    if (
      (detail?.relation?.role === 'original' || detail?.language?.toUpperCase() === 'JPN')
      && unheldCandidates.length > 0
    ) {
      const existingSet = await verifyEditionsExistBatch(unheldCandidates);
      if (existingSet) {
        chainNodes = chainNodes.filter(n => n.isCurrent || n.held || existingSet.has(n.rj));
      }
    }

    return {
      preen: { ...preen, libraryName },
      meta: {
        rawRj,
        canonicalRj,
        title: w.title,
        circle: w.circle || '—',
        releaseDate: w.release_date || '—',
        cvs: [],
        tags: (w.user_tags ?? []).map(t => t.name),
        coverUrl,
        chainNodes,
        source: 'preen',
      },
    };
  }

  const { meta, preen: finalPreen } = await resolveUncollectedPreview(rawRj, preen);
  const libTargetRj = finalPreen.status === 'held'
    ? canonicalRj
    : finalPreen.status === 'chain-held'
      ? finalPreen.chainHeldRj
      : null;
  const libraryName = libTargetRj
    ? await resolveWorkFirstLibraryName(libTargetRj)
    : null;
  return {
    preen: { ...finalPreen, libraryName },
    meta,
  };
}

interface AjaxWorkEntry {
  work_name?: string
  maker_name?: string
  translation_info?: {
    is_original?: boolean
    is_parent?: boolean
    is_child?: boolean
    original_workno?: string | null
    parent_workno?: string | null
    child_worknos?: string[]
    lang?: string | null
  }
  translators?: Array<{
    product_id?: string
    work_name?: string
    maker_name?: string
    translation_info?: { lang?: string }
  }>
}

const editionGroupCache = new Map<string, DlsiteEditionGroup | null>();

async function queryProductAjaxInfo(
  floor: string,
  rawRj: string,
): Promise<AjaxWorkEntry | null> {
  if (!isValidRj(rawRj))
    return null;
  const reqId = toRequestCode(rawRj);
  try {
    const { data } = await gmGetJson<Record<string, AjaxWorkEntry>>(
      `https://www.dlsite.com/${encodeURIComponent(floor)}/product/info/ajax?product_id=${encodeURIComponent(reqId)}&cdn_cache_min=1&locale=zh_CN`,
    );
    if (!data)
      return null;
    return data[reqId] ?? Object.values(data)[0] ?? null;
  }
  catch {
    return null;
  }
}

function extractChildrenFromAjaxEntry(
  entry: AjaxWorkEntry | null,
  parentCanonical: string,
): DlsiteEditionChild[] {
  if (!entry)
    return [];
  const result: DlsiteEditionChild[] = [];
  const seen = new Set<string>([parentCanonical]);

  if (Array.isArray(entry.translators)) {
    for (const tr of entry.translators) {
      const pid = tr?.product_id?.trim().toUpperCase() || '';
      if (!pid || !isValidRj(pid))
        continue;
      const canonical = toCanonicalRj(pid);
      if (seen.has(canonical))
        continue;
      seen.add(canonical);
      const translator = tr.maker_name?.trim() || undefined;
      result.push({
        rj: toRequestCode(canonical),
        translator,
      });
    }
  }

  if (Array.isArray(entry.translation_info?.child_worknos)) {
    for (const rawChild of entry.translation_info.child_worknos) {
      const code = rawChild?.trim().toUpperCase() || '';
      if (!code || !isValidRj(code))
        continue;
      const canonical = toCanonicalRj(code);
      if (seen.has(canonical))
        continue;
      seen.add(canonical);
      result.push({
        rj: toRequestCode(canonical),
      });
    }
  }

  return result;
}

export async function fetchDlsiteEditionGroup(
  floor: string,
  pathRj: string,
  translationRj = '',
): Promise<DlsiteEditionGroup | null> {
  if (!isValidRj(pathRj))
    return null;
  const pathCanonical = toCanonicalRj(pathRj);

  if (editionGroupCache.has(pathCanonical)) {
    return editionGroupCache.get(pathCanonical) ?? null;
  }

  const entry = await queryProductAjaxInfo(floor, pathRj);
  if (!entry)
    return null;

  const rawParent = entry.translation_info?.parent_workno;
  if (
    entry.translation_info?.is_child
    && rawParent
    && isValidRj(rawParent)
    && toCanonicalRj(rawParent) !== pathCanonical
  ) {
    const parentCanonical = toCanonicalRj(rawParent);
    const parentCode = toRequestCode(parentCanonical);
    let group = editionGroupCache.get(parentCanonical);
    if (group === undefined) {
      const parentEntry = await queryProductAjaxInfo(floor, parentCode);
      if (!parentEntry)
        return null;
      const children = extractChildrenFromAjaxEntry(parentEntry, parentCanonical);
      if (!children.some(c => toCanonicalRj(c.rj) === pathCanonical)) {
        children.push({
          rj: toRequestCode(pathCanonical),
          translator: entry.maker_name?.trim() || undefined,
        });
      }
      group = { parentRj: parentCode, children };
      editionGroupCache.set(parentCanonical, group);
    }
    else if (group && !group.children.some(c => toCanonicalRj(c.rj) === pathCanonical)) {
      group.children.push({
        rj: toRequestCode(pathCanonical),
        translator: entry.maker_name?.trim() || undefined,
      });
    }
    if (group) {
      editionGroupCache.set(pathCanonical, group);
    }
    return group ?? null;
  }

  const hasValidTranslation = Boolean(
    translationRj
    && isValidRj(translationRj)
    && toCanonicalRj(translationRj) !== pathCanonical,
  );
  if (
    entry.translation_info?.is_parent
    || (entry.translators?.length ?? 0) > 0
    || (entry.translation_info?.child_worknos?.length ?? 0) > 0
    || hasValidTranslation
  ) {
    const parentCode = toRequestCode(pathCanonical);
    const children = extractChildrenFromAjaxEntry(entry, pathCanonical);
    if (hasValidTranslation) {
      const transCanonical = toCanonicalRj(translationRj);
      if (!children.some(c => toCanonicalRj(c.rj) === transCanonical)) {
        children.push({
          rj: toRequestCode(transCanonical),
        });
      }
    }
    const group: DlsiteEditionGroup | null = children.length > 0
      ? { parentRj: parentCode, children }
      : null;
    editionGroupCache.set(pathCanonical, group);
    return group;
  }

  editionGroupCache.set(pathCanonical, null);
  return null;
}

export function buildDlsiteSearchTargets(
  group: DlsiteEditionGroup | null,
  activeRj: string,
  fallbackPathRj: string,
  fallbackTranslationRj: string,
  domChildRjs: string[] = [],
): DlsiteSearchTarget[] {
  if (!isValidRj(activeRj))
    return [];
  const activeCanonical = toCanonicalRj(activeRj);
  const rawParent = group?.parentRj || fallbackPathRj;
  if (!rawParent || !isValidRj(rawParent))
    return [];
  const parentCanonical = toCanonicalRj(rawParent);
  const parentRj = toRequestCode(parentCanonical);

  const childMap = new Map<string, DlsiteEditionChild>();
  for (const child of group?.children ?? []) {
    if (!isValidRj(child.rj))
      continue;
    const cCanonical = toCanonicalRj(child.rj);
    if (cCanonical === parentCanonical || childMap.has(cCanonical))
      continue;
    childMap.set(cCanonical, {
      rj: toRequestCode(cCanonical),
      translator: child.translator,
    });
  }

  for (const extra of [fallbackTranslationRj, ...domChildRjs]) {
    if (!extra || !isValidRj(extra))
      continue;
    const cCanonical = toCanonicalRj(extra);
    if (cCanonical === parentCanonical || childMap.has(cCanonical))
      continue;
    childMap.set(cCanonical, {
      rj: toRequestCode(cCanonical),
    });
  }

  const children = Array.from(childMap.values());
  if (children.length === 0)
    return [];

  const parentTarget: DlsiteSearchTarget = {
    rj: parentRj,
    role: 'parent',
    badge: '父级',
    isCurrent: parentCanonical === activeCanonical,
  };

  const childTargets: DlsiteSearchTarget[] = children.map((child, idx) => ({
    rj: child.rj,
    role: 'child',
    badge: children.length > 1
      ? `译版${idx + 1}`
      : '译版',
    translator: child.translator,
    isCurrent: toCanonicalRj(child.rj) === activeCanonical,
  }));

  return [parentTarget, ...childTargets];
}

/**
 * Fetch localized Traditional Chinese title for DLsite translation pages.
 */
export async function fetchDlsiteTraditionalTitle(
  floor: string,
  productId: string,
  translationId: string,
): Promise<string | null> {
  const reqId = toRequestCode(productId);
  try {
    const { data } = await gmGetJson<Record<string, AjaxWorkEntry>>(
      `https://www.dlsite.com/${encodeURIComponent(floor)}/product/info/ajax?product_id=${encodeURIComponent(reqId)}&cdn_cache_min=1&locale=zh_TW`,
    );
    if (!data)
      return null;
    const item = data[reqId] ?? Object.values(data)[0];
    if (!item)
      return null;

    if (translationId && Array.isArray(item.translators)) {
      const targetReq = toRequestCode(translationId);
      const matched = item.translators.find(
        t =>
          t.product_id?.toUpperCase() === translationId.toUpperCase()
          || t.product_id?.toUpperCase() === targetReq,
      );
      if (matched?.work_name)
        return matched.work_name;
    }

    if (Array.isArray(item.translators)) {
      const hant = item.translators.find(
        t => t.translation_info?.lang === 'CHI_HANT',
      );
      if (hant?.work_name)
        return hant.work_name;
    }

    return item.work_name ?? null;
  }
  catch {
    return null;
  }
}

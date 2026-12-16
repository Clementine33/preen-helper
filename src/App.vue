<script setup lang="ts">
import type { SiteContext } from './core/rj';
import type { AsmrProbeResult } from './services/asmr';
import type { DlsiteSearchTarget, ResolvedWorkPreview } from './services/dlsite';
import type { PreenProbeResult } from './services/preen';
import { GM_openInTab, GM_setClipboard } from '$';
import { onMounted, onUnmounted, ref } from 'vue';
import BubbleDock from './components/BubbleDock.vue';
import PreviewCard from './components/PreviewCard.vue';
import {
  detectSiteContext,
  isValidRj,
  resolveActiveRjFromUrl,
  toCanonicalRj,
  toRequestCode,
} from './core/rj';
import { settings } from './core/settings';
import {
  injectDlsiteUserSelectUnlock,
  startDlsiteTitleReplacer,
  watchUrlChanges,
} from './enhancers/dlsitePage';
import { startSouthPlusScanner } from './enhancers/southPlusScanner';
import { probeAsmrOne } from './services/asmr';
import {
  buildDlsiteSearchTargets,
  fetchDlsiteEditionGroup,
  resolveUncollectedPreview,
  resolveWorkPreview,
} from './services/dlsite';
import {
  buildPreenWorkWebUrl,
  probePreenRelatedEditions,
  probePreenWork,
} from './services/preen';

const siteContext = ref<SiteContext>(detectSiteContext());
const bubbleDockRef = ref<InstanceType<typeof BubbleDock> | null>(null);
const activeRj = ref('');
const selectedRj = ref('');
const searchTargets = ref<DlsiteSearchTarget[]>([]);
const preenResult = ref<PreenProbeResult | null>(null);
const asmrResult = ref<AsmrProbeResult | null>(null);
const toast = ref('');

// Preview Card state (South-Plus)
const hoveredRj = ref('');
const hoverRect = ref<DOMRect | null>(null);
const hoverLoading = ref(false);
const hoverResolved = ref<ResolvedWorkPreview | null>(null);
const isOverCard = ref(false);
let leaveTimer: number | null = null;
let hoverSeq = 0;
let pageProbeSeq = 0;
let asmrSeq = 0;

function showToast(msg: string) {
  toast.value = msg;
  window.setTimeout(() => {
    if (toast.value === msg)
      toast.value = '';
  }, 2000);
}

function collectDomEditionRjs(): string[] {
  const nodes = document.querySelectorAll<HTMLElement>(
    '[data-product_id], [data-component="work-language-link"][data-work-no]',
  );
  const list: string[] = [];
  for (const el of nodes) {
    const id = (el.dataset.product_id ?? el.dataset.workNo)?.trim().toUpperCase();
    if (id)
      list.push(id);
  }
  return list;
}

function collectDomTranslationRjs(pathRj: string): string[] {
  if (!isValidRj(pathRj))
    return [];
  const pathCanonical = toCanonicalRj(pathRj);
  const seen = new Set<string>([pathCanonical]);
  const result: string[] = [];

  for (const anchor of document.querySelectorAll<HTMLAnchorElement>('a[href*="translation="]')) {
    const rawHref = anchor.getAttribute('href');
    if (!rawHref)
      continue;
    let parsed: URL;
    try {
      parsed = new URL(rawHref, window.location.href);
    }
    catch {
      continue;
    }
    const baseMatch = parsed.pathname.match(/\/product_id\/(RJ(?:\d{8}|\d{6}))/i);
    const linkBaseRj = baseMatch?.[1]?.toUpperCase() || '';
    if (!linkBaseRj || !isValidRj(linkBaseRj) || toCanonicalRj(linkBaseRj) !== pathCanonical)
      continue;
    const transParam = (parsed.searchParams.get('translation') || '').trim().toUpperCase();
    if (!transParam || !isValidRj(transParam))
      continue;
    const transCanonical = toCanonicalRj(transParam);
    if (seen.has(transCanonical))
      continue;
    seen.add(transCanonical);
    result.push(transParam);
  }
  return result;
}

async function probeCurrentDlsitePage() {
  const info = resolveActiveRjFromUrl();
  if (!info)
    return;
  const seq = ++pageProbeSeq;
  const aSeq = ++asmrSeq;
  activeRj.value = info.activeRj;
  selectedRj.value = info.activeRj;
  searchTargets.value = buildDlsiteSearchTargets(
    null,
    info.activeRj,
    info.pathRj,
    info.translationRj,
    collectDomTranslationRjs(info.pathRj),
  );
  preenResult.value = null;
  asmrResult.value = {
    rj: toCanonicalRj(info.activeRj),
    status: 'loading',
    workUrl: `https://www.asmr.one/work/${toRequestCode(info.activeRj)}`,
  };

  const targetRj = info.activeRj;
  const [pRes, aRes, editionGroup] = await Promise.all([
    probePreenWork(targetRj),
    probeAsmrOne(targetRj),
    fetchDlsiteEditionGroup(info.floor, info.pathRj, info.translationRj),
  ]);

  if (seq !== pageProbeSeq)
    return;
  if (aSeq === asmrSeq) {
    asmrResult.value = aRes;
  }
  searchTargets.value = buildDlsiteSearchTargets(
    editionGroup,
    info.activeRj,
    info.pathRj,
    info.translationRj,
    collectDomTranslationRjs(info.pathRj),
  );

  if (pRes.status === 'uncollected') {
    const domRjs = collectDomEditionRjs();
    const { preen: chainPreen } = await resolveUncollectedPreview(targetRj, pRes);
    if (seq !== pageProbeSeq)
      return;
    // Page RJs catch circle-made Chinese editions, whose Japanese original DLsite's relations omit.
    const finalPreen = await probePreenRelatedEditions(chainPreen, domRjs);
    if (seq !== pageProbeSeq)
      return;
    preenResult.value = finalPreen;
  }
  else {
    preenResult.value = pRes;
  }
}

async function handleSelectTarget(rj: string) {
  const clean = rj.trim();
  if (!clean || !isValidRj(clean))
    return;
  const canonical = toCanonicalRj(clean);
  if (
    selectedRj.value
    && isValidRj(selectedRj.value)
    && toCanonicalRj(selectedRj.value) === canonical
  ) {
    return;
  }

  selectedRj.value = clean;
  const seq = ++asmrSeq;
  const pageSeq = pageProbeSeq;
  const reqCode = toRequestCode(canonical);
  asmrResult.value = {
    rj: canonical,
    status: 'loading',
    workUrl: `https://www.asmr.one/work/${reqCode}`,
  };

  const res = await probeAsmrOne(clean);
  if (seq === asmrSeq && pageSeq === pageProbeSeq) {
    asmrResult.value = res;
  }
}

async function handleHoverRj(rj: string, rect: DOMRect) {
  if (leaveTimer !== null) {
    window.clearTimeout(leaveTimer);
    leaveTimer = null;
  }
  if (hoveredRj.value === rj && hoverResolved.value) {
    hoverRect.value = rect;
    return;
  }

  hoveredRj.value = rj;
  hoverRect.value = rect;
  hoverLoading.value = true;
  hoverResolved.value = null;

  const seq = ++hoverSeq;
  try {
    const resolved = await resolveWorkPreview(rj);
    if (seq !== hoverSeq)
      return;
    hoverResolved.value = resolved;
  }
  finally {
    if (seq === hoverSeq) {
      hoverLoading.value = false;
    }
  }
}

function scheduleClosePreview() {
  if (leaveTimer !== null)
    window.clearTimeout(leaveTimer);
  leaveTimer = window.setTimeout(() => {
    if (!isOverCard.value) {
      hoveredRj.value = '';
      hoverResolved.value = null;
    }
  }, 220);
}

function handleCopyRj(rj: string) {
  try {
    GM_setClipboard(rj, 'text');
  }
  catch {
    navigator.clipboard?.writeText(rj).catch(() => {});
  }
  showToast(`已复制 ${rj}`);
}

function handleSearchSouthPlus(rj: string) {
  const mirror = (settings.southPlusMirror || 'south-plus.net')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '') || 'south-plus.net';
  const params = new URLSearchParams({
    step: '2',
    keyword: rj,
    method: 'OR',
    pwuser: '',
    sch_area: '0',
    f_fid: 'all',
    sch_time: 'all',
    orderway: 'postdate',
    asc: 'DESC',
  });
  const url = `https://${mirror}/search.php?${params.toString()}`;
  GM_openInTab(url, { active: !settings.openInBackground, insert: true, setParent: true });
  showToast(`已搜索 ${rj}`);
}

function handleOpenDlsite(rj: string) {
  const reqCode = toRequestCode(rj);
  GM_openInTab(`https://www.dlsite.com/maniax/work/=/product_id/${reqCode}.html`, {
    active: true,
  });
}

function handleOpenPreen(rj: string) {
  GM_openInTab(buildPreenWorkWebUrl(rj), { active: true });
}

function handleOpenAsmr(url: string) {
  GM_openInTab(url, { active: true });
}

function handleOpenUrl(url: string) {
  GM_openInTab(url, { active: true });
}

const cleanups: Array<() => void> = [];

onMounted(() => {
  const ctx = detectSiteContext();
  siteContext.value = ctx;

  if (ctx === 'dlsite-work') {
    injectDlsiteUserSelectUnlock();
    cleanups.push(startDlsiteTitleReplacer());
    void probeCurrentDlsitePage();
    cleanups.push(
      watchUrlChanges(() => {
        const nextCtx = detectSiteContext();
        siteContext.value = nextCtx;
        if (nextCtx === 'dlsite-work') {
          void probeCurrentDlsitePage();
        }
      }),
    );
  }
  else if (ctx === 'south-plus') {
    cleanups.push(
      startSouthPlusScanner({
        onHoverRj: (rj, rect) => void handleHoverRj(rj, rect),
        onLeaveRj: scheduleClosePreview,
      }),
    );
  }
});

onUnmounted(() => {
  for (const fn of cleanups) fn();
  if (leaveTimer !== null)
    window.clearTimeout(leaveTimer);
});

function openSettings() {
  bubbleDockRef.value?.openSettings();
}

defineExpose({ openSettings });
</script>

<template>
  <template v-if="siteContext !== 'other'">
    <PreviewCard
      v-if="siteContext === 'south-plus' && hoveredRj"
      :rj="hoveredRj"
      :loading="hoverLoading"
      :resolved="hoverResolved"
      :anchor-rect="hoverRect"
      @mouseenter="isOverCard = true"
      @mouseleave="
        isOverCard = false;
        scheduleClosePreview();
      "
      @copy-rj="handleCopyRj"
      @open-dlsite="handleOpenDlsite"
      @open-preen="handleOpenPreen"
    />

    <BubbleDock
      ref="bubbleDockRef"
      :site-context="siteContext"
      :active-rj="activeRj"
      :selected-rj="selectedRj"
      :search-targets="searchTargets"
      :preen-result="preenResult"
      :asmr-result="asmrResult"
      :toast="toast"
      @copy-rj="handleCopyRj"
      @search-south-plus="handleSearchSouthPlus"
      @select-target="handleSelectTarget"
      @open-asmr="handleOpenAsmr"
      @open-preen="handleOpenPreen"
      @open-dlsite="handleOpenDlsite"
      @open-url="handleOpenUrl"
      @reprobe="probeCurrentDlsitePage"
    />
  </template>
</template>

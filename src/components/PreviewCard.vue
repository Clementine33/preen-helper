<script setup lang="ts">
import type { ResolvedWorkPreview } from '../services/dlsite';
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { settings } from '../core/settings';

const props = defineProps<{
  rj: string
  loading: boolean
  resolved: ResolvedWorkPreview | null
  anchorRect: DOMRect | null
}>();

const emit = defineEmits<{
  mouseenter: []
  mouseleave: []
  copyRj: [rj: string]
  openDlsite: [rj: string]
  openPreen: [rj: string]
}>();

const cardRef = ref<HTMLElement | null>(null);
const pos = ref({ top: 80, left: 40, maxHeight: 600 });

function updatePosition() {
  const rect = props.anchorRect;
  const el = cardRef.value;
  const margin = 12;
  const gap = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const availH = Math.max(200, vh - margin * 2);

  if (!rect) {
    pos.value = { top: margin, left: margin, maxHeight: availH };
    return;
  }

  const cardW = el?.offsetWidth || 324;
  const cardH = Math.min(el?.offsetHeight || 460, availH);

  // Horizontal clamp
  const left = Math.max(margin, Math.min(rect.left, vw - cardW - margin));

  // Vertical: prefer below, then above, otherwise clamp to whichever fits best
  const belowTop = rect.bottom + gap;
  const aboveTop = rect.top - cardH - gap;
  let top: number;

  if (belowTop + cardH <= vh - margin) {
    top = belowTop;
  }
  else if (aboveTop >= margin) {
    top = aboveTop;
  }
  else {
    const spaceBelow = vh - margin - rect.bottom - gap;
    const spaceAbove = rect.top - margin - gap;
    top = spaceBelow >= spaceAbove
      ? Math.max(margin, vh - margin - cardH)
      : margin;
  }

  pos.value = {
    top: Math.round(top),
    left: Math.round(left),
    maxHeight: Math.round(availH),
  };
}

const cardStyle = computed(() => ({
  top: `${pos.value.top}px`,
  left: `${pos.value.left}px`,
  maxHeight: `${pos.value.maxHeight}px`,
}));

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  void nextTick(updatePosition);
  if (cardRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => updatePosition());
    resizeObserver.observe(cardRef.value);
  }
  window.addEventListener('resize', updatePosition);
});

onUnmounted(() => {
  resizeObserver?.disconnect();
  window.removeEventListener('resize', updatePosition);
});

watch(
  [
    () => props.anchorRect,
    () => props.loading,
    () => props.resolved,
  ],
  () => {
    void nextTick(updatePosition);
  },
);

const preenLibraryName = computed(() => {
  const s = props.resolved?.preen.status;
  if (s !== 'held' && s !== 'chain-held')
    return '';
  return props.resolved?.preen.libraryName?.trim() || '';
});

const preenBadgeText = computed(() => {
  const s = props.resolved?.preen.status;
  const r = props.resolved?.preen.rating;
  if (s === 'held') {
    return r
      ? `● 已持有 ★${r}`
      : '● 已持有';
  }
  if (s === 'chain-held') {
    const base = r
      ? `◐ 同链持有 ★${r}`
      : '◐ 同链持有';
    const chainRj = props.resolved?.preen.chainHeldRj;
    if (!preenLibraryName.value && chainRj)
      return `${base} (${chainRj})`;
    return base;
  }
  if (s === 'offline')
    return '✕ Preen 离线';
  return '○ 未收录';
});

const preenBadgeTitle = computed(() => {
  if (props.loading)
    return '';
  const parts = [preenBadgeText.value];
  if (props.resolved?.preen.status === 'chain-held') {
    const chainRj = props.resolved?.preen.chainHeldRj;
    if (chainRj && !preenBadgeText.value.includes(chainRj))
      parts.push(`(${chainRj})`);
  }
  if (preenLibraryName.value)
    parts.push(preenLibraryName.value);
  return parts.join(' ');
});

const preenClass = computed(() => `is-${props.resolved?.preen.status ?? 'uncollected'}`);
const canOpenPreen = computed(() => {
  const s = props.resolved?.preen.status;
  return s === 'held' || s === 'chain-held';
});

const displayChainNodes = computed(() => {
  const nodes = props.resolved?.meta.chainNodes ?? [];
  if (nodes.length > 1)
    return nodes;
  const works = props.resolved?.preen.chainWorks ?? [];
  if (works.length > 0) {
    return works.map(cw => ({
      rj: cw.rj,
      roleLabel: cw.language || '关联',
      isCurrent: false,
      held: true,
    }));
  }
  return [];
});
</script>

<template>
  <div
    ref="cardRef"
    class="ph-preview"
    :style="cardStyle"
    @mouseenter="emit('mouseenter')"
    @mouseleave="emit('mouseleave')"
  >
    <div class="ph-dossier-top" :class="preenClass">
      <span class="ph-dossier-left" :title="preenBadgeTitle">
        <span class="ph-dossier-status">{{ loading ? '查询中...' : preenBadgeText }}</span>
        <span v-if="!loading && preenLibraryName" class="ph-dossier-lib">{{ preenLibraryName }}</span>
      </span>
      <span class="ph-mono ph-dossier-rj">{{ rj }}</span>
    </div>

    <div class="ph-cover-wrap">
      <img
        v-if="resolved?.meta.coverUrl"
        :src="resolved.meta.coverUrl"
        class="ph-cover" :class="[{ 'is-blur': settings.sfwBlur }]"
        alt="作品封面"
      >
      <span v-else class="ph-cover-empty">
        {{ loading ? '加载中...' : '暂无封面' }}
      </span>
      <button class="ph-blur-btn" @click="settings.sfwBlur = !settings.sfwBlur">
        {{ settings.sfwBlur ? '显示封面' : 'SFW 模糊' }}
      </button>
    </div>

    <div class="ph-dossier-body">
      <div class="ph-title">
        {{ loading ? `正在查询 ${rj}...` : resolved?.meta.title || rj }}
      </div>
      <div v-if="!loading && resolved?.meta.errorDetail" class="ph-meta-line" style="color:#dc2626;">
        {{ resolved.meta.errorDetail }}
      </div>
      <template v-if="!loading && resolved">
        <div class="ph-meta-line">
          <span>{{ resolved.meta.circle }}</span>
          <span>·</span>
          <span class="ph-mono">{{ resolved.meta.releaseDate }}</span>
        </div>
        <div v-if="resolved.meta.cvs.length" class="ph-meta-line">
          声优: {{ resolved.meta.cvs.join(' / ') }}
        </div>
        <div v-if="resolved.meta.tags.length" class="ph-tags">
          <span v-for="t in resolved.meta.tags" :key="t">{{ t }}</span>
        </div>
        <div v-if="displayChainNodes.length" class="ph-chain-box">
          <div class="ph-chain-title">
            版本链
          </div>
          <button
            v-for="node in displayChainNodes"
            :key="node.rj"
            class="ph-chain-item"
            :class="{ 'is-held': node.held, 'is-current': node.isCurrent }"
            @click="node.held ? emit('openPreen', node.rj) : emit('openDlsite', node.rj)"
          >
            <span class="ph-chain-left">
              <span class="ph-chain-role">{{ node.roleLabel }}</span>
              <span class="ph-mono">{{ node.rj }}</span>
              <span v-if="node.isCurrent" class="ph-chain-cur">当前</span>
            </span>
            <span>{{ node.held ? '已持有' : 'DLsite' }} ↗</span>
          </button>
        </div>
      </template>
    </div>

    <div class="ph-dossier-foot">
      <button @click="emit('copyRj', rj)">
        复制 RJ
      </button>
      <button @click="emit('openDlsite', rj)">
        DLsite ↗
      </button>
      <button
        class="is-signal"
        :disabled="!canOpenPreen"
        @click="emit('openPreen', resolved?.preen.chainHeldRj || rj)"
      >
        Preen ↗
      </button>
    </div>
  </div>
</template>

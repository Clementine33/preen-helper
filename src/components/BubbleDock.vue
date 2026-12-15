<script setup lang="ts">
import type { SiteContext } from '../core/rj';
import type { AsmrProbeResult } from '../services/asmr';
import type { DlsiteSearchTarget, ResolvedWorkPreview } from '../services/dlsite';
import type { PreenProbeResult } from '../services/preen';
import { computed, onUnmounted, ref } from 'vue';
import {
  ASMR_MIRRORS,
  DEFAULT_SOUTH_PLUS_MIRRORS,
  isValidRj,
  toCanonicalRj,
  toRequestCode,
} from '../core/rj';
import { getNormalizedBaseUrl, settings } from '../core/settings';
import { resolveWorkPreview } from '../services/dlsite';
import { checkPreenHealth } from '../services/preen';

const props = defineProps<{
  siteContext: SiteContext
  activeRj: string
  selectedRj?: string
  searchTargets?: DlsiteSearchTarget[]
  preenResult: PreenProbeResult | null
  asmrResult: AsmrProbeResult | null
  toast: string
}>();

const emit = defineEmits<{
  copyRj: [rj: string]
  searchSouthPlus: [rj: string]
  selectTarget: [rj: string]
  openAsmr: [url: string]
  openPreen: [rj: string]
  openDlsite: [rj: string]
  openUrl: [url: string]
  reprobe: []
}>();

const expanded = ref(false);
const activeTab = ref<'main' | 'lookup' | 'settings'>(
  props.siteContext === 'south-plus'
    ? 'lookup'
    : 'main',
);

// Manual RJ lookup state
const manualRjInput = ref('');
const manualLoading = ref(false);
const manualResult = ref<ResolvedWorkPreview | null>(null);

// Preen health check state
const healthText = ref('点击检测');

async function runHealthCheck() {
  healthText.value = '检测中...';
  const res = await checkPreenHealth();
  if (res.ok) {
    healthText.value = `在线 (${res.version ?? 'ok'})`;
    if (props.siteContext === 'dlsite-work') {
      emit('reprobe');
    }
  }
  else {
    healthText.value = `离线${res.error
      ? ` (${res.error})`
      : ''}`;
  }
}

async function runManualLookup() {
  const val = manualRjInput.value.trim().toUpperCase();
  if (!isValidRj(val))
    return;
  manualLoading.value = true;
  try {
    manualResult.value = await resolveWorkPreview(val);
  }
  finally {
    manualLoading.value = false;
  }
}

function statusText(status?: string): string {
  if (status === 'held')
    return '已持有';
  if (status === 'chain-held')
    return '同链持有';
  if (status === 'offline')
    return '离线';
  if (status === 'uncollected')
    return '未收录';
  return '查询中';
}

// Draggable bubble position
let dragging = false;
let startX = 0;
let startY = 0;
let startRight = 0;
let startBottom = 0;

function onDragStart(e: MouseEvent) {
  if (e.button !== 0)
    return;
  dragging = true;
  startX = e.clientX;
  startY = e.clientY;
  startRight = settings.bubblePos.right;
  startBottom = settings.bubblePos.bottom;
  window.addEventListener('mousemove', onDragMove);
  window.addEventListener('mouseup', onDragEnd);
}

function onDragMove(e: MouseEvent) {
  if (!dragging)
    return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  settings.bubblePos.right = Math.max(8, Math.min(window.innerWidth - 120, startRight - dx));
  settings.bubblePos.bottom = Math.max(8, Math.min(window.innerHeight - 60, startBottom - dy));
}

function onDragEnd() {
  dragging = false;
  window.removeEventListener('mousemove', onDragMove);
  window.removeEventListener('mouseup', onDragEnd);
}

onUnmounted(onDragEnd);

const anchorStyle = computed(() => ({
  right: `${settings.bubblePos.right}px`,
  bottom: `${settings.bubblePos.bottom}px`,
}));

const preenShort = computed(() => {
  const s = props.preenResult?.status;
  if (s === 'held')
    return '已持有';
  if (s === 'chain-held')
    return '同链';
  if (s === 'offline')
    return '离线';
  if (!s)
    return '...';
  return '未收录';
});

const preenLabel = computed(() => {
  const s = props.preenResult?.status;
  if (s === 'held')
    return '● 已持有';
  if (s === 'chain-held')
    return '◐ 同链持有';
  if (s === 'offline')
    return '✕ Preen 离线';
  if (!s)
    return '查询中...';
  return '○ 未收录';
});

const canOpenPreen = computed(() => {
  const s = props.preenResult?.status;
  return s === 'held' || s === 'chain-held';
});

const effectiveRj = computed(() => (props.selectedRj || props.activeRj).trim());

function safeCanonical(rj: string): string {
  const clean = rj.trim();
  if (!clean || !isValidRj(clean))
    return clean.toUpperCase();
  return toCanonicalRj(clean);
}

function isTargetSelected(rj: string): boolean {
  const eff = effectiveRj.value;
  if (!eff)
    return false;
  return safeCanonical(rj) === safeCanonical(eff);
}

const asmrOpenUrl = computed(() => {
  const eff = effectiveRj.value;
  if (!eff)
    return 'https://www.asmr.one/';
  const effCanon = safeCanonical(eff);
  if (props.asmrResult?.rj && safeCanonical(props.asmrResult.rj) === effCanon)
    return props.asmrResult.workUrl;
  const req = isValidRj(eff)
    ? toRequestCode(eff)
    : eff;
  return `https://www.asmr.one/work/${req}`;
});

const preenOpenRj = computed(() => {
  const eff = effectiveRj.value;
  const pr = props.preenResult;
  if (!pr || !eff)
    return eff;
  const effCanon = safeCanonical(eff);
  if (pr.exactWork && pr.exactWork.copy_count > 0 && safeCanonical(pr.exactWork.rj) === effCanon)
    return pr.exactWork.rj;
  const chainMatch = pr.chainWorks.find(w => w.copy_count > 0 && safeCanonical(w.rj) === effCanon);
  if (chainMatch)
    return chainMatch.rj;
  if (pr.exactWork && pr.exactWork.copy_count > 0)
    return pr.exactWork.rj;
  return pr.chainHeldRj || eff;
});

function openSettings() {
  expanded.value = true;
  activeTab.value = 'settings';
  settings.bubblePos.right = Math.max(8, Math.min(Math.max(8, window.innerWidth - 360), settings.bubblePos.right));
  settings.bubblePos.bottom = Math.max(8, Math.min(Math.max(8, window.innerHeight - 120), settings.bubblePos.bottom));
}

defineExpose({ openSettings });
</script>

<template>
  <div class="ph-anchor" :style="anchorStyle">
    <!-- Collapsed Ticker Bar -->
    <div v-if="!expanded" class="ph-ticker">
      <span class="ph-tk-drag" title="按住拖拽位置" @mousedown.stop="onDragStart">
        <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" aria-hidden="true">
          <rect x="2" y="2" width="2" height="2" />
          <rect x="6" y="2" width="2" height="2" />
          <rect x="2" y="6" width="2" height="2" />
          <rect x="6" y="6" width="2" height="2" />
          <rect x="2" y="10" width="2" height="2" />
          <rect x="6" y="10" width="2" height="2" />
        </svg>
      </span>
      <button
        class="ph-tk-trigger"
        @click="expanded = true"
      >
        <span class="ph-tk-id">
          {{ siteContext === 'dlsite-work' ? effectiveRj : 'PREEN' }}
        </span>
        <template v-if="siteContext === 'dlsite-work'">
          <span class="ph-tk-pill" :class="`is-${preenResult?.status ?? 'uncollected'}`">
            {{ preenShort }}
          </span>
          <span class="ph-tk-pill" :class="`is-asmr-${asmrResult?.status ?? 'loading'}`">
            <span>ASMR</span>
            <span>{{ asmrResult?.status === 'found' ? '✓' : asmrResult?.status === 'loading' ? '…' : '—' }}</span>
          </span>
        </template>
        <span v-else class="ph-tk-pill is-held">助手</span>
      </button>
    </div>

    <!-- Expanded Dock -->
    <div v-else class="ph-dock">
      <div class="ph-rail">
        <button
          :class="{ 'is-active': activeTab === 'main' }"
          title="主面板"
          @click="activeTab = 'main'"
        >
          01
        </button>
        <button
          :class="{ 'is-active': activeTab === 'lookup' }"
          title="RJ 快查"
          @click="activeTab = 'lookup'"
        >
          02
        </button>
        <button
          :class="{ 'is-active': activeTab === 'settings' }"
          title="设置"
          @click="activeTab = 'settings'"
        >
          03
        </button>
        <button class="ph-rail-close" title="收起" @click="expanded = false">
          ✕
        </button>
      </div>

      <div class="ph-stack">
        <div class="ph-stack-head" title="按住拖拽位置" @mousedown="onDragStart">
          <span class="ph-sh-mode">
            {{
              activeTab === 'main'
                ? '控制台'
                : activeTab === 'lookup'
                  ? 'RJ 快查'
                  : '系统设置'
            }}
          </span>
          <span class="ph-mono">
            {{ siteContext === 'dlsite-work' ? effectiveRj : 'SOUTH-PLUS' }}
          </span>
        </div>

        <!-- Tab 01: Main -->
        <div v-if="activeTab === 'main'" class="ph-commands">
          <template v-if="siteContext === 'dlsite-work'">
            <div class="ph-telemetry-box">
              <div class="ph-tel-row">
                <span>Preen 库</span>
                <strong :class="`txt-${preenResult?.status ?? 'uncollected'}`">
                  {{ preenLabel }}
                </strong>
              </div>
              <div class="ph-tel-row">
                <span>ASMR.one</span>
                <strong :class="asmrResult?.status === 'found' ? 'txt-held' : ''">
                  {{
                    asmrResult?.status === 'found'
                      ? '● 已收录'
                      : asmrResult?.status === 'loading'
                        ? '探测中...'
                        : '○ 未找到'
                  }}
                </strong>
              </div>
              <div v-if="preenResult?.chainWorks?.length" class="ph-tel-sub">
                关联已持有:
                {{ preenResult.chainWorks.map((w) => w.language ? `${w.rj}(${w.language})` : w.rj).join(', ') }}
              </div>
              <div v-else-if="preenResult?.rating" class="ph-tel-sub">
                评分: {{ preenResult.rating }}/10
                <template v-if="preenResult.favorite">
                  · ★ 已收藏
                </template>
              </div>
            </div>

            <div v-if="(searchTargets?.length ?? 0) > 1" class="ph-target-box">
              <div class="ph-target-head">
                <span>目标版本</span>
              </div>
              <div class="ph-target-list">
                <button
                  v-for="target in searchTargets"
                  :key="target.rj"
                  class="ph-target-row"
                  :class="{ 'is-selected': isTargetSelected(target.rj) }"
                  :title="`${target.badge} ${target.rj}${target.translator ? ` (${target.translator})` : ''}`"
                  @click="emit('selectTarget', target.rj)"
                >
                  <span class="ph-target-row-left">
                    <span class="ph-target-badge">{{ target.badge }}</span>
                    <span class="ph-mono ph-target-rj">{{ target.rj }}</span>
                    <span v-if="target.translator" class="ph-target-translator">{{ target.translator }}</span>
                  </span>
                  <span class="ph-target-row-right">
                    <span v-if="target.isCurrent" class="ph-target-page">本页</span>
                    <span class="ph-target-dot">{{ isTargetSelected(target.rj) ? '●' : '○' }}</span>
                  </span>
                </button>
              </div>
            </div>
            <button class="ph-cmd-btn is-volt" @click="emit('searchSouthPlus', effectiveRj)">
              <span>搜索 South-Plus</span>
              <span>↗</span>
            </button>
            <button class="ph-cmd-btn" @click="emit('copyRj', effectiveRj)">
              <span>复制 {{ effectiveRj }}</span>
              <span>⎘</span>
            </button>
            <button
              class="ph-cmd-btn"
              @click="emit('openAsmr', asmrOpenUrl)"
            >
              <span>打开 ASMR.one</span>
              <span>↗</span>
            </button>
            <button
              class="ph-cmd-btn is-signal"
              :disabled="!canOpenPreen"
              @click="emit('openPreen', preenOpenRj)"
            >
              <span>在 Preen 中打开</span>
              <span>↗</span>
            </button>
          </template>

          <template v-else>
            <button class="ph-cmd-btn is-volt" @click="activeTab = 'lookup'">
              <span>前往 RJ 编号快查</span>
              <span>→</span>
            </button>
            <button class="ph-cmd-btn is-signal" @click="emit('openUrl', getNormalizedBaseUrl())">
              <span>打开 Preen 首页</span>
              <span>↗</span>
            </button>
          </template>
        </div>

        <!-- Tab 02: Manual RJ Probe -->
        <div v-else-if="activeTab === 'lookup'" class="ph-commands">
          <input
            v-model="manualRjInput"
            class="ph-input"
            placeholder="输入 RJ 号，例如 RJ01234567"
            @keydown.enter="runManualLookup"
          >
          <button
            class="ph-cmd-btn is-volt"
            :disabled="manualLoading"
            @click="runManualLookup"
          >
            <span>{{ manualLoading ? '查询中...' : '查询 Preen + DLsite' }}</span>
            <span>→</span>
          </button>

          <div v-if="manualResult" class="ph-telemetry-box">
            <div class="ph-tel-row">
              <span>{{ manualResult.meta.rawRj }}</span>
              <strong :class="`txt-${manualResult.preen.status}`">
                {{ statusText(manualResult.preen.status) }}
              </strong>
            </div>
            <div class="ph-tel-sub">
              {{ manualResult.meta.title }}
            </div>
            <div class="ph-tel-sub">
              {{ manualResult.meta.circle }}
            </div>
          </div>

          <div v-if="manualResult" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <button class="ph-cmd-btn" @click="emit('openDlsite', manualResult.meta.rawRj)">
              <span>DLsite</span>
              <span>↗</span>
            </button>
            <button
              class="ph-cmd-btn is-signal"
              :disabled="
                manualResult.preen.status !== 'held'
                  && manualResult.preen.status !== 'chain-held'
              "
              @click="
                emit(
                  'openPreen',
                  manualResult.preen.chainHeldRj || manualResult.meta.rawRj,
                )
              "
            >
              <span>Preen</span>
              <span>↗</span>
            </button>
          </div>
        </div>

        <!-- Tab 03: Config -->
        <div v-else class="ph-commands">
          <label class="ph-field">
            <span>Preen 服务地址</span>
            <input v-model="settings.preenBaseUrl" class="ph-input">
          </label>
          <label class="ph-field">
            <span>Bearer Token（可选）</span>
            <input
              v-model="settings.preenToken"
              type="password"
              class="ph-input"
              placeholder="本地模式可留空"
            >
          </label>
          <label class="ph-field">
            <span>South-Plus 默认镜像</span>
            <select v-model="settings.southPlusMirror" class="ph-input">
              <option v-for="m in DEFAULT_SOUTH_PLUS_MIRRORS" :key="m" :value="m">
                {{ m }}
              </option>
            </select>
          </label>
          <label class="ph-field">
            <span>ASMR.one 探测镜像</span>
            <select v-model="settings.asmrMirror" class="ph-input">
              <option v-for="m in ASMR_MIRRORS" :key="m" :value="m">
                {{ m }}
              </option>
            </select>
          </label>
          <label class="ph-check">
            <input v-model="settings.hoverPreviewEnabled" type="checkbox">
            <span>South-Plus 启用 RJ 悬停预览</span>
          </label>
          <label class="ph-check">
            <input v-model="settings.sfwBlur" type="checkbox">
            <span>预览卡片封面 SFW 模糊</span>
          </label>
          <label class="ph-check">
            <input v-model="settings.translateTitle" type="checkbox">
            <span>DLsite 翻译版标题自动替换</span>
          </label>
          <label class="ph-check">
            <input v-model="settings.openInBackground" type="checkbox">
            <span>后台标签页打开外部搜索</span>
          </label>
          <button class="ph-cmd-btn" @click="runHealthCheck">
            <span>测试 Preen 连接：{{ healthText }}</span>
            <span>↻</span>
          </button>
        </div>

        <div v-if="toast" class="ph-toast ph-mono">
          {{ toast }}
        </div>
      </div>
    </div>
  </div>
</template>

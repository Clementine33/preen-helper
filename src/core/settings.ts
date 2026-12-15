import { GM_getValue, GM_setValue } from '$';
import { reactive, watch } from 'vue';

export interface BubblePosition {
  right: number
  bottom: number
}

export interface HelperSettings {
  preenBaseUrl: string
  preenToken: string
  southPlusMirror: string
  asmrMirror: string
  translateTitle: boolean
  hoverPreviewEnabled: boolean
  sfwBlur: boolean
  openInBackground: boolean
  bubblePos: BubblePosition
}

const SETTINGS_KEY = 'preen_helper_settings_v1';

export const DEFAULT_SETTINGS: HelperSettings = {
  preenBaseUrl: 'http://127.0.0.1:8765',
  preenToken: '',
  southPlusMirror: 'south-plus.net',
  asmrMirror: 'api.asmr-200.com',
  translateTitle: true,
  hoverPreviewEnabled: true,
  sfwBlur: false,
  openInBackground: true,
  bubblePos: { right: 24, bottom: 24 },
};

function loadSettings(): HelperSettings {
  try {
    const raw = GM_getValue<string | Partial<HelperSettings>>(SETTINGS_KEY, '');
    if (!raw) {
      return {
        ...DEFAULT_SETTINGS,
        bubblePos: { ...DEFAULT_SETTINGS.bubblePos },
      };
    }
    const parsed = typeof raw === 'string'
      ? (JSON.parse(raw) as Partial<HelperSettings>)
      : raw;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      bubblePos: {
        ...DEFAULT_SETTINGS.bubblePos,
        ...(parsed.bubblePos ?? {}),
      },
    };
  }
  catch {
    return {
      ...DEFAULT_SETTINGS,
      bubblePos: { ...DEFAULT_SETTINGS.bubblePos },
    };
  }
}

export const settings = reactive<HelperSettings>(loadSettings());

watch(
  settings,
  (val) => {
    try {
      GM_setValue(SETTINGS_KEY, JSON.stringify(val));
    }
    catch {
      // Ignore storage quota errors
    }
  },
  { deep: true },
);

export function getNormalizedBaseUrl(): string {
  let raw = settings.preenBaseUrl.trim();
  if (!raw)
    return DEFAULT_SETTINGS.preenBaseUrl;
  if (!/^https?:\/\//i.test(raw)) {
    raw = `http://${raw}`;
  }
  return raw.replace(/\/+$/, '').replace(/\/api\/v1$/i, '') || DEFAULT_SETTINGS.preenBaseUrl;
}

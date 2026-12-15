import { resolveActiveRjFromUrl } from '../core/rj';
import { settings } from '../core/settings';
import { fetchDlsiteTraditionalTitle } from '../services/dlsite';

const UNLOCK_STYLE_ID = 'preen-helper-unlock-style';
const TRAD_HINT_RE = /繁体中文|繁體中文|繁体|繁體/;

export function injectDlsiteUserSelectUnlock(): void {
  if (document.getElementById(UNLOCK_STYLE_ID))
    return;
  const style = document.createElement('style');
  style.id = UNLOCK_STYLE_ID;
  style.textContent = `
    #work_name, .headline__title, .c-productTitleBoxPc, .c-productTitleBoxSp {
      user-select: text !important;
      -webkit-user-select: text !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

/**
 * Non-invasive Traditional Chinese title replacement for DLsite translation pages.
 */
export function startDlsiteTitleReplacer(): () => void {
  let replacedForUrl = '';
  let observer: MutationObserver | null = null;

  async function tryReplace() {
    if (!settings.translateTitle)
      return;
    const href = window.location.href;
    if (replacedForUrl === href)
      return;

    const info = resolveActiveRjFromUrl(href);
    if (!info)
      return;

    const el = document.querySelector<HTMLElement>('#work_name, .headline__title');
    if (!el)
      return;

    const text = (el.textContent ?? '').trim();
    if (!text || !TRAD_HINT_RE.test(text))
      return;

    replacedForUrl = href;
    const localized = await fetchDlsiteTraditionalTitle(
      info.floor,
      info.pathRj,
      info.translationRj,
    );
    if (!localized || localized === text)
      return;

    // Re-check element is still mounted
    const currentEl = document.querySelector<HTMLElement>('#work_name, .headline__title');
    if (currentEl) {
      currentEl.textContent = localized;
      document.title = document.title.replace(text, localized);
    }
  }

  void tryReplace();

  observer = new MutationObserver(() => {
    void tryReplace();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  return () => {
    observer?.disconnect();
    observer = null;
  };
}

export function watchUrlChanges(onChange: (href: string) => void): () => void {
  let lastHref = window.location.href;

  const check = () => {
    const next = window.location.href;
    if (next !== lastHref) {
      lastHref = next;
      onChange(next);
    }
  };

  window.addEventListener('popstate', check);
  const timer = window.setInterval(check, 800);

  return () => {
    window.removeEventListener('popstate', check);
    window.clearInterval(timer);
  };
}

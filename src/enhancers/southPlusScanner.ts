import { RJ_STRICT_REGEX } from '../core/rj';
import { settings } from '../core/settings';

const TOKEN_CLASS = 'preen-helper-rj-token';
const STYLE_ID = 'preen-helper-rj-token-style';
const SHADOW_HOST_ID = 'preen-helper-shadow-host';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'TEXTAREA',
  'INPUT',
  'SELECT',
  'OPTION',
  'CODE',
  'PRE',
  'NOSCRIPT',
  'SVG',
]);

function injectTokenStyle(): void {
  if (document.getElementById(STYLE_ID))
    return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .${TOKEN_CLASS} {
      background: rgba(210, 255, 0, 0.24);
      padding: 0 2px;
      cursor: pointer;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-weight: 600;
    }
    .${TOKEN_CLASS}:hover {
      background: #d2ff00;
      color: #0d0d0d;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

function shouldSkipNode(node: Node): boolean {
  let cur: Node | null = node.parentNode;
  while (cur && cur.nodeType === Node.ELEMENT_NODE) {
    const el = cur as HTMLElement;
    if (el.id === SHADOW_HOST_ID)
      return true;
    if (el.classList.contains(TOKEN_CLASS))
      return true;
    if (SKIP_TAGS.has(el.tagName))
      return true;
    if (el.isContentEditable)
      return true;
    cur = cur.parentNode;
  }
  return false;
}

function wrapTextNode(textNode: Text): void {
  const text = textNode.nodeValue;
  if (!text || !/RJ\d{6}/i.test(text))
    return;

  RJ_STRICT_REGEX.lastIndex = 0;
  let lastIndex = 0;
  const frag = document.createDocumentFragment();
  let matched = false;

  for (;;) {
    const match = RJ_STRICT_REGEX.exec(text);
    if (match === null)
      break;
    matched = true;
    const rj = match[1].toUpperCase();
    if (match.index > lastIndex) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const span = document.createElement('span');
    span.className = TOKEN_CLASS;
    span.dataset.rj = rj;
    span.textContent = match[1];
    frag.appendChild(span);
    lastIndex = match.index + match[0].length;
  }

  if (!matched)
    return;
  if (lastIndex < text.length) {
    frag.appendChild(document.createTextNode(text.slice(lastIndex)));
  }
  textNode.parentNode?.replaceChild(frag, textNode);
}

function scanSubtree(root: Node): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const targets: Text[] = [];
  for (;;) {
    const node = walker.nextNode();
    if (node === null)
      break;
    const t = node as Text;
    if (t.nodeValue && /RJ\d{6}/i.test(t.nodeValue) && !shouldSkipNode(t)) {
      targets.push(t);
    }
  }
  for (const t of targets) {
    wrapTextNode(t);
  }
}

export interface SouthPlusScannerCallbacks {
  onHoverRj: (rj: string, rect: DOMRect) => void
  onLeaveRj: () => void
}

function extractRjFromElement(el: HTMLElement): { rj: string, target: HTMLElement } | null {
  const token = el.closest<HTMLElement>(`.${TOKEN_CLASS}`);
  if (token && token.dataset.rj) {
    return { rj: token.dataset.rj, target: token };
  }

  const link = el.closest<HTMLAnchorElement>('a');
  if (link && !link.closest(`#${SHADOW_HOST_ID}`)) {
    const hrefMatch = link.href.match(/\b(RJ(?:\d{8}|\d{6}))\b/i);
    if (hrefMatch) {
      return {
        rj: hrefMatch[1].toUpperCase(),
        target: link,
      };
    }
  }

  return null;
}

/**
 * Scan South-Plus pages for plain-text RJ codes using non-link <span> wrappers
 * (no <a> injection), and delegate hover events for Preview Card.
 */
export function startSouthPlusScanner(callbacks: SouthPlusScannerCallbacks): () => void {
  injectTokenStyle();
  if (document.body) {
    scanSubtree(document.body);
  }

  let debounceTimer: number | null = null;
  const pendingRoots = new Set<Node>();

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const added of m.addedNodes) {
        if (
          added.nodeType === Node.ELEMENT_NODE
          && (added as HTMLElement).id === SHADOW_HOST_ID
        ) {
          continue;
        }
        pendingRoots.add(added);
      }
    }
    if (debounceTimer !== null)
      return;
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null;
      for (const root of pendingRoots) {
        if (root.isConnected)
          scanSubtree(root);
      }
      pendingRoots.clear();
    }, 250);
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }

  const onMouseOver = (e: MouseEvent) => {
    if (!settings.hoverPreviewEnabled)
      return;
    const target = e.target as HTMLElement | null;
    if (!target)
      return;
    const hit = extractRjFromElement(target);
    if (hit) {
      callbacks.onHoverRj(hit.rj, hit.target.getBoundingClientRect());
    }
  };

  const onMouseOut = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target)
      return;
    const hit = extractRjFromElement(target);
    if (hit) {
      callbacks.onLeaveRj();
    }
  };

  document.addEventListener('mouseover', onMouseOver, true);
  document.addEventListener('mouseout', onMouseOut, true);

  return () => {
    observer.disconnect();
    if (debounceTimer !== null)
      window.clearTimeout(debounceTimer);
    document.removeEventListener('mouseover', onMouseOver, true);
    document.removeEventListener('mouseout', onMouseOut, true);
  };
}

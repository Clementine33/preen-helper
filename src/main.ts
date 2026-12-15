import { createApp } from 'vue';
import App from './App.vue';
import { detectSiteContext } from './core/rj';
import dockStyles from './styles/dock.css?inline';

const SHADOW_HOST_ID = 'preen-helper-shadow-host';
const FONT_LINK_ID = 'preen-helper-wqy-font';
const FONT_CSS_URL = 'https://fontsapi.zeoseven.com/10/main/result.css';

function ensureFontLoaded() {
  if (document.getElementById(FONT_LINK_ID))
    return;
  const link = document.createElement('link');
  link.id = FONT_LINK_ID;
  link.rel = 'stylesheet';
  link.href = FONT_CSS_URL;
  (document.head || document.documentElement).appendChild(link);
}

function mountShadowApp() {
  if (detectSiteContext() === 'other')
    return;
  if (document.getElementById(SHADOW_HOST_ID))
    return;

  ensureFontLoaded();

  const host = document.createElement('div');
  host.id = SHADOW_HOST_ID;
  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = dockStyles;
  shadow.appendChild(style);

  const root = document.createElement('div');
  shadow.appendChild(root);

  (document.body || document.documentElement).appendChild(host);
  createApp(App).mount(root);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountShadowApp, { once: true });
}
else {
  mountShadowApp();
}

import type { Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import monkey, { cdn } from 'vite-plugin-monkey';
import pkg from './package.json' with { type: 'json' };

const DEV_CLIENT_ID = 'virtual:vite-plugin-monkey-dev-client';
const RESOLVED_DEV_CLIENT_ID = `\0${DEV_CLIENT_ID}`;
const GM_EXPORTS = [
  'GM',
  'GM_addElement',
  'GM_addStyle',
  'GM_addValueChangeListener',
  'GM_audio',
  'GM_cookie',
  'GM_deleteValue',
  'GM_deleteValues',
  'GM_download',
  'GM_getResourceText',
  'GM_getResourceURL',
  'GM_getTab',
  'GM_getTabs',
  'GM_getValue',
  'GM_getValues',
  'GM_info',
  'GM_listValues',
  'GM_log',
  'GM_notification',
  'GM_openInTab',
  'GM_registerMenuCommand',
  'GM_removeValueChangeListener',
  'GM_saveTab',
  'GM_setClipboard',
  'GM_setValue',
  'GM_setValues',
  'GM_unregisterMenuCommand',
  'GM_webRequest',
  'GM_xmlhttpRequest',
  'unsafeWindow',
] as const;

function monkeyDevClientPlugin(): Plugin {
  return {
    name: 'preen:monkey-dev-client',
    apply: 'serve',
    enforce: 'pre',
    resolveId(source) {
      if (source === '$' || source === 'vite-plugin-monkey/dist/client') {
        return RESOLVED_DEV_CLIENT_ID;
      }
    },
    load(id) {
      if (id !== RESOLVED_DEV_CLIENT_ID)
        return;
      return [
        'const resolveMonkeyWindow = () => {',
        '  if (typeof __MONKEY_WINDOW_KEY__ === "string" && document[__MONKEY_WINDOW_KEY__]) {',
        '    return document[__MONKEY_WINDOW_KEY__];',
        '  }',
        '  try {',
        '    const keys = Object.keys(document).filter(k => k.startsWith("__monkeyWindow-"));',
        '    for (let i = keys.length - 1; i >= 0; i--) {',
        '      const candidate = document[keys[i]];',
        '      if (candidate && (typeof candidate.GM_registerMenuCommand === "function" || typeof candidate.GM_xmlhttpRequest === "function" || typeof candidate.GM === "object")) {',
        '        return candidate;',
        '      }',
        '    }',
        '  } catch {}',
        '  return window;',
        '};',
        'export const monkeyWindow = resolveMonkeyWindow();',
        ...GM_EXPORTS.map(name => `export const ${name} = monkeyWindow.${name};`),
      ].join('\n');
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqUrl = (req as { url?: string, originalUrl?: string }).url ?? req.originalUrl;
        if (reqUrl && (reqUrl.includes(DEV_CLIENT_ID) || reqUrl.startsWith('/__vite-plugin-monkey.'))) {
          res.setHeader('Cache-Control', 'no-store');
        }
        next();
      });
    },
  };
}

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  return {
    plugins: [
      monkeyDevClientPlugin(),
      vue(),
      monkey({
        entry: 'src/main.ts',
        userscript: {
          'name': 'Preen Helper',
          'namespace': 'https://github.com/Clementine33/preen-helper',
          'version': pkg.version,
          'description':
            'Bridge DLsite & South-Plus mirror sites with your local Preen doujin audio library',
          'author': 'Clementine33',
          'icon':
            'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2Ij48cmVjdCB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgcng9IjU4IiBmaWxsPSIjMjAyMTI0Ii8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTUuNzEgNS4wOSkgc2NhbGUoMC4xOTg3OCkiPjxwYXRoIGZpbGw9IiNmNGYxZWEiIGQ9Ik0zMDAgMTAzMEM0OTkuMiAxMDEyLjYgNzY3LjUgODY3LjIgODQwLjggNzAyLjlDOTE4LjEgNTI5LjUgODkwLjIgMzYxLjYgNzY5IDI3MC4xQzYyOC45IDE2NC40IDM4Ni44IDE5NS4yIDMwMi42IDMyOS41QzI2MS45IDM5NC4yIDI2OS4yIDQ3Mi43IDMxOS44IDUxNC42QzM2Mi4xIDU0OS42IDQyMy4xIDU1Mi4zIDQ1NC42IDUyMC41QzQ3MS4yIDUwMy43IDQ3MC40IDQ5Mi4xIDQ1MC43IDQ1OS44QzQyNi45IDQyMSA0MjAuNSAzOTcuMyA0MjYuOSAzNzJDNDM4LjUgMzI2LjEgNDg4LjQgMjkzLjEgNTQyLjUgMjk1LjNDNTc1LjQgMjk2LjcgNTk4LjggMzA5LjUgNjE3IDMzNi4xQzYyMi4yIDM0My43IDYyMy41IDM0NSA2MjguMiAzNDYuOUM2MzcuOSAzNTEgNzI0LjIgMzg1LjYgNzQ5LjEgMzk1LjRDNzgxIDQwNCA3OTMgNDE0IDc4NiA0MjVDNzgxIDQzMyA3NjggNDMyIDczNCA0MjNDNjE0IDM4NiA1NjcuNiAzNzggNTM4LjMgMzk1LjlDNTEyLjggNDEzLjggNTE0LjIgNDQzLjEgNTQyLjUgNDgxLjVDNjAzLjUgNTY0LjEgNjMxLjkgNjk3LjQgNjA4LjUgNzkxQzU3OS43IDkwNy40IDQ0NC45IDk5MS4yIDMwMCAxMDMwWiIvPjxjaXJjbGUgY3g9Ijk5OSIgY3k9IjQwMy41IiByPSI3MCIgZmlsbD0iI2Q5MzAyNSIvPjxjaXJjbGUgY3g9Ijk5OSIgY3k9IjYyMy41IiByPSI3MCIgZmlsbD0iI2Y0ZjFlYSIvPjxjaXJjbGUgY3g9IjU2Ny41IiBjeT0iMzQ3IiByPSIyMSIgZmlsbD0iI2Y0ZjFlYSIvPjwvZz48L3N2Zz4K',
          'homepageURL': 'https://github.com/Clementine33/preen-helper',
          'supportURL': 'https://github.com/Clementine33/preen-helper/issues',
          ...(isBuild
            ? {
                updateURL:
                  'https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.meta.js',
                downloadURL:
                  'https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.user.js',
              }
            : {}),
          'run-at': 'document-end',
          'noframes': true,
          'match': [
            'https://*.dlsite.com/*/product_id/*',
            'https://*.dlsite.com/*/work/=/product_id/*',
            'https://*.dlsite.com/*/announce/=/product_id/*',
            '*://*.east-plus.net/*',
            '*://*.south-plus.net/*',
            '*://*.white-plus.net/*',
            '*://*.north-plus.net/*',
            '*://*.level-plus.net/*',
            '*://*.soul-plus.net/*',
            '*://*.snow-plus.net/*',
            '*://*.spring-plus.net/*',
            '*://*.summer-plus.net/*',
          ],
          'grant': [
            'GM_xmlhttpRequest',
            'GM_getValue',
            'GM_setValue',
            'GM_deleteValue',
            'GM_setClipboard',
            'GM_openInTab',
            'GM_registerMenuCommand',
          ],
          'connect': [
            '127.0.0.1',
            'localhost',
            'dlsite.com',
            'www.dlsite.com',
            'api.asmr-200.com',
            'api.asmr.one',
            '*',
          ],
        },
        build: {
          metaFileName: true,
          externalGlobals: {
            vue: cdn.jsdelivr('Vue', 'dist/vue.global.prod.js'),
          },
        },
      }),
    ],
  };
});

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import monkey, { cdn } from 'vite-plugin-monkey';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  plugins: [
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
        'icon': 'https://www.dlsite.com/images/web/common/logo/pc/logo-dlsite.png',
        'homepageURL': 'https://github.com/Clementine33/preen-helper',
        'supportURL': 'https://github.com/Clementine33/preen-helper/issues',
        'updateURL':
          'https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.meta.js',
        'downloadURL':
          'https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.user.js',
        'run-at': 'document-idle',
        'match': [
          'https://*.dlsite.com/*/product_id/*',
          'https://*.dlsite.com/*/work/=/product_id/*',
          'https://*.dlsite.com/*/announce/=/product_id/*',
          'https://*.east-plus.net/*',
          'https://*.south-plus.net/*',
          'https://*.white-plus.net/*',
          'https://*.north-plus.net/*',
          'https://*.level-plus.net/*',
          'https://*.soul-plus.net/*',
          'https://*.snow-plus.net/*',
          'https://*.spring-plus.net/*',
          'https://*.summer-plus.net/*',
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
});

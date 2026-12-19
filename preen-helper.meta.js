// ==UserScript==
// @name         Preen Helper
// @namespace    https://github.com/Clementine33/preen-helper
// @version      0.1.1
// @author       Clementine33
// @description  Bridge DLsite & South-Plus mirror sites with your local Preen doujin audio library
// @license      GPL-3.0
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2Ij48cmVjdCB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgcng9IjU4IiBmaWxsPSIjMjAyMTI0Ii8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTUuNzEgNS4wOSkgc2NhbGUoMC4xOTg3OCkiPjxwYXRoIGZpbGw9IiNmNGYxZWEiIGQ9Ik0zMDAgMTAzMEM0OTkuMiAxMDEyLjYgNzY3LjUgODY3LjIgODQwLjggNzAyLjlDOTE4LjEgNTI5LjUgODkwLjIgMzYxLjYgNzY5IDI3MC4xQzYyOC45IDE2NC40IDM4Ni44IDE5NS4yIDMwMi42IDMyOS41QzI2MS45IDM5NC4yIDI2OS4yIDQ3Mi43IDMxOS44IDUxNC42QzM2Mi4xIDU0OS42IDQyMy4xIDU1Mi4zIDQ1NC42IDUyMC41QzQ3MS4yIDUwMy43IDQ3MC40IDQ5Mi4xIDQ1MC43IDQ1OS44QzQyNi45IDQyMSA0MjAuNSAzOTcuMyA0MjYuOSAzNzJDNDM4LjUgMzI2LjEgNDg4LjQgMjkzLjEgNTQyLjUgMjk1LjNDNTc1LjQgMjk2LjcgNTk4LjggMzA5LjUgNjE3IDMzNi4xQzYyMi4yIDM0My43IDYyMy41IDM0NSA2MjguMiAzNDYuOUM2MzcuOSAzNTEgNzI0LjIgMzg1LjYgNzQ5LjEgMzk1LjRDNzgxIDQwNCA3OTMgNDE0IDc4NiA0MjVDNzgxIDQzMyA3NjggNDMyIDczNCA0MjNDNjE0IDM4NiA1NjcuNiAzNzggNTM4LjMgMzk1LjlDNTEyLjggNDEzLjggNTE0LjIgNDQzLjEgNTQyLjUgNDgxLjVDNjAzLjUgNTY0LjEgNjMxLjkgNjk3LjQgNjA4LjUgNzkxQzU3OS43IDkwNy40IDQ0NC45IDk5MS4yIDMwMCAxMDMwWiIvPjxjaXJjbGUgY3g9Ijk5OSIgY3k9IjQwMy41IiByPSI3MCIgZmlsbD0iI2Q5MzAyNSIvPjxjaXJjbGUgY3g9Ijk5OSIgY3k9IjYyMy41IiByPSI3MCIgZmlsbD0iI2Y0ZjFlYSIvPjxjaXJjbGUgY3g9IjU2Ny41IiBjeT0iMzQ3IiByPSIyMSIgZmlsbD0iI2Y0ZjFlYSIvPjwvZz48L3N2Zz4K
// @homepageURL  https://github.com/Clementine33/preen-helper
// @supportURL   https://github.com/Clementine33/preen-helper/issues
// @downloadURL  https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.user.js
// @updateURL    https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.meta.js
// @match        https://*.dlsite.com/*/product_id/*
// @match        https://*.dlsite.com/*/work/=/product_id/*
// @match        https://*.dlsite.com/*/announce/=/product_id/*
// @match        *://*.east-plus.net/*
// @match        *://*.south-plus.net/*
// @match        *://*.white-plus.net/*
// @match        *://*.north-plus.net/*
// @match        *://*.level-plus.net/*
// @match        *://*.soul-plus.net/*
// @match        *://*.snow-plus.net/*
// @match        *://*.spring-plus.net/*
// @match        *://*.summer-plus.net/*
// @require      https://cdn.jsdelivr.net/npm/vue@3.5.47/dist/vue.global.prod.js
// @connect      127.0.0.1
// @connect      localhost
// @connect      dlsite.com
// @connect      www.dlsite.com
// @connect      api.asmr-200.com
// @connect      api.asmr.one
// @connect      *
// @grant        GM_deleteValue
// @grant        GM_getValue
// @grant        GM_openInTab
// @grant        GM_registerMenuCommand
// @grant        GM_setClipboard
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @run-at       document-end
// @noframes
// ==/UserScript==
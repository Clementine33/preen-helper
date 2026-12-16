# Architecture & Subsystem Contracts

## HTTP & concurrency (`src/services/http.ts`)
- All external requests use `GM_xmlhttpRequest` because Preen ships with an empty `PREEN_CORS_ORIGINS` allowlist by default and DLsite / ASMR.one reject browser-origin fetches.
- A host queue caps queued requests at `MAX_CONCURRENCY = 3`; Preen calls pass `skipQueue: true` (fast local reads, plus Source Preview, which may take 5s and is rate-limited by Preen itself).
- Cloudflare challenges (`403` / `429` / `503` with `cf-mitigated: challenge` or challenge HTML) and `429` responses arm a 60s per-host cooldown circuit breaker (`DEFAULT_COOLDOWN_MS`).
- `gmGetJson` returns `{ status, data: null }` on `404` and `405` so optional endpoints fail quietly.

## Preen integration (`src/services/preen.ts`)
- `getNormalizedBaseUrl()` (`src/core/settings.ts`) prepends `http://` when absent, trims trailing slashes, and strips any trailing `/api/v1`. Optional auth uses `Authorization: Bearer <token>`.
- **Endpoints consumed**:
  - `GET /api/v1/health` — connectivity check; resets `librariesCache`, and clears the offline flag on success.
  - `GET /api/v1/works?q={canonicalRj}&limit=20` — Chain Lookup; sibling held matches (`chainWorks`) filter out `language` values outside `JPN`, `CHI_HANS`, and `CHI_HANT`.
  - `GET /api/v1/works/{rj}` — work detail (`relation`, `relation_nodes`, `edition_tree`, `copies`).
  - `GET /api/v1/libraries` — 5-minute in-memory map (`baseUrl|token` key, in-flight deduplication, single `forceRefresh` retry when a warm cache misses an ID; falls back from `name` to last `root_path` segment or `id`).
  - `GET /api/v1/dlsite/{rj}` — L2 Source Preview of a DLsite number (`relation`, `edition_tree`, `voice_actors[].name`, `source_tags[].name`; no `relation_nodes` or `copies`). Not requested when Preen is offline; any failure (`404` from an older Preen or an unknown number, `503`, timeout) falls back to DLsite. Preen keeps static data for 7 days but computes `held` per request, so never write this answer to `previewCache`.
- **Offline flag (`offlineKey`)**: when Chain Lookup is refused or times out (`HttpError` status `0`, not HTTP errors), the page skips L1 and L2 and goes straight to DLsite. The flag is in memory and tied to the `baseUrl|token` key, so a page reload, a changed URL or token, or a successful health check makes it query Preen again; DLsite in-page navigation does not.
- **First-library lookup**: resolves from `detail.copies[0].library_id` (falling back to `chainHeldRj` when status is `chain-held`).
- **Unlinked original fallback**: when Chain Lookup returns `uncollected`, `probePreenRelatedEditions` probes up to 6 unique RJs: the `held` nodes of the Source Preview `edition_tree`, or DLsite `language_editions` / `translation_info` on direct fallback. DLsite work pages that are still `uncollected` then probe page RJs (`collectDomEditionRjs`: `[data-product_id]` and the language links' `[data-work-no]`); keep this step, because DLsite reports circle-made Chinese editions as originals and Preen's tree misses their Japanese original.

## DLsite resolution, chains & caches (`src/services/dlsite.ts`, `src/enhancers/dlsitePage.ts`)
- **Three-tier preview (`resolveWorkPreview`)**: L1 Preen collected (`exactWork.title` present; cover uses `local_cover` endpoint or `_360x360.jpg`) → L2 Preen Source Preview (chain built from `edition_tree`, whose nodes stand in for `relation_nodes`) → L3 DLsite `product.json` (`locale=zh_CN`, re-queried with `zh_TW` when `isTraditionalChineseWork` matches) with `product/info/ajax` fallback.
- **Uncollected works**: `resolveUncollectedPreview` is the shared L2 + L3 path for `resolveWorkPreview` (South-Plus hover, Dock manual lookup) and the DLsite page probe. L2 titles follow the edition's own language and tags follow Preen's tag-language setting; L3 keeps the `zh_CN` / `zh_TW` rules.
- **Covers & original circle**: prefers `image_thumb_touch` / `toDlsiteThumb360` (`360×360` aspect-preserving resize matching the 4:3 card frame). Non-original works resolve `original_workno` via `locale=ja_JP` (`resolveOriginalCircle`) instead of displaying `"大家一起来翻译"` or translator circles.
- **Greedy hover version chain (`JPN` / `CHI_HANS` / `CHI_HANT` only)**:
  - Original → self + Simplified/Traditional parent editions, pruned by a single batched `product/info/ajax` check (`verifyEditionsExistBatch`).
  - Parent edition → original + self.
  - Child translation → original + parent + self (performs 1-hop `parent_workno` fetch when `original_workno` is missing).
  - Hover chain rows show only role badge, RJ, `当前`, and `已持有 ↗` / `DLsite ↗`.
- **Persistent cache (`previewCache`)**: `PersistentLruCache` on `GM_getValue` / `GM_setValue` under key `preen_helper_preview_cache_v4` (200 entries; 24h hit TTL, 15m miss TTL). Bump the key version on `WorkPreviewMeta` schema or semantic changes; never store live `PreenProbeResult` here.
- **DLsite edition selector (`fetchDlsiteEditionGroup`, `buildDlsiteSearchTargets`)**: queries `/{floor}/product/info/ajax` (in-memory `editionGroupCache`, skipping network failures) to collect parent/child editions (`translators[].{product_id, maker_name}` and `translation_info.child_worknos`), merged with same-`pathRj` DOM `a[href*="translation="]` links. Selecting an edition updates `selectedRj` and re-probes ASMR.one behind `asmrSeq` + `pageProbeSeq` guards so South-Plus search, clipboard copy, and ASMR.one share **Target RJ**.
- **Traditional Chinese title replacement (`dlsitePage.ts`)**: runs only when `settings.translateTitle` is on and the page title matches `TRAD_HINT_RE`, writing `.textContent` directly (avoids `.innerText`).

## South-Plus mirrors & scanner (`src/enhancers/southPlusScanner.ts`, `src/App.vue`)
- **PHPWind search contract**: `search.php` must receive `step=2`, `keyword`, `method=OR`, `pwuser=`, `sch_area=0`, `f_fid=all`, `sch_time=all`, `orderway=postdate`, `asc=DESC` (missing `sch_time=all` or adding `s_type` returns 0 results). Tabs open with `{ active: !settings.openInBackground, insert: true, setParent: true }`. Forum cookies are domain-scoped across the 9 mirrors.
- **Multi-RJ title wrapping**: `SKIP_TAGS` intentionally omits `'A'` so multiple RJ tokens inside one `<a>` link wrap as separate `<span class="preen-helper-rj-token" data-rj="...">` targets with no bottom border.

## ASMR.one probing (`src/services/asmr.ts`)
- Queries `https://{asmrMirror}/api/search/{reqCode}` (plus `/api/workInfo/{numericId}` fallback for `api.asmr.one`), tags results with canonical `rj`, and caches `'found'` / `'not-found'` in memory per `${mirror}|${canonicalRj}` (never `'error'`).

## Shadow DOM, fonts & UI mechanics (`src/main.ts`, `src/components/`, `src/styles/dock.css`)
- **Shadow DOM `@font-face` gotcha**: Chromium ignores `@font-face` declared only inside Shadow DOM stylesheets; `main.ts` injects the `WenQuanYi Bitmap Song 16px` stylesheet `<link>` into `document.head` alongside `@import` in `dock.css`.
- **Viewport clamping (`PreviewCard.vue`)**: `ResizeObserver` measures real rendered height to clamp within viewport bounds with `maxHeight` overflow scroll.
- **Dock navigation**: `src/main.ts` registers `GM_registerMenuCommand('打开设置', ...)` synchronously at startup (`document-end`, `@noframes`) and delegates via `App` / `BubbleDock` `defineExpose` `openSettings()` (re-mounting Shadow DOM if removed); Dock defaults to Tab `01` on DLsite and Tab `02` on Mirror Sites.
- **Dev server `$` client & update URLs (`vite.config.ts`)**: `preen:monkey-dev-client` redirects `$` to a non-cached virtual module with dynamic `__monkeyWindow-*` fallback in `serve` mode to avoid Vite 8's `immutable` cache poisoning `GM_*` APIs after userscript header edits, and restricts `@updateURL`/`@downloadURL` to `build` mode.

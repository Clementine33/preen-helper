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

(function(vue) {
	"use strict";
	var _GM_getValue = (() => typeof GM_getValue != "undefined" ? GM_getValue : void 0)();
	var _GM_openInTab = (() => typeof GM_openInTab != "undefined" ? GM_openInTab : void 0)();
	var _GM_registerMenuCommand = (() => typeof GM_registerMenuCommand != "undefined" ? GM_registerMenuCommand : void 0)();
	var _GM_setClipboard = (() => typeof GM_setClipboard != "undefined" ? GM_setClipboard : void 0)();
	var _GM_setValue = (() => typeof GM_setValue != "undefined" ? GM_setValue : void 0)();
	var _GM_xmlhttpRequest = (() => typeof GM_xmlhttpRequest != "undefined" ? GM_xmlhttpRequest : void 0)();
	var RJ_STRICT_REGEX = /\b(RJ(?:\d{8}|\d{6}))\b/gi;
	var RJ_SINGLE_REGEX = /^RJ(?:\d{8}|\d{6})$/i;
	var DEFAULT_SOUTH_PLUS_MIRRORS = [
		"east-plus.net",
		"south-plus.net",
		"white-plus.net",
		"north-plus.net",
		"level-plus.net",
		"soul-plus.net",
		"snow-plus.net",
		"spring-plus.net",
		"summer-plus.net"
	];
	var ASMR_MIRRORS = ["api.asmr-200.com", "api.asmr.one"];
	function toCanonicalRj(raw) {
		const cleaned = raw.trim().toUpperCase();
		if (!RJ_SINGLE_REGEX.test(cleaned)) throw new Error(`Invalid RJ code: ${raw}`);
		return `RJ${cleaned.slice(2).padStart(8, "0")}`;
	}
	function toRequestCode(raw) {
		const canonical = toCanonicalRj(raw);
		const significant = canonical.slice(2).replace(/^0+/, "") || "0";
		if (significant.length <= 6) return `RJ${significant.padStart(6, "0")}`;
		return canonical;
	}
	function toNumericId(raw) {
		return toCanonicalRj(raw).slice(2).replace(/^0+/, "") || "0";
	}
	function isValidRj(raw) {
		return RJ_SINGLE_REGEX.test(raw.trim());
	}
	function detectSiteContext(hostname = window.location.hostname, href = window.location.href) {
		const host = hostname.toLowerCase();
		if (host === "dlsite.com" || host.endsWith(".dlsite.com")) {
			if (/(?:\/product_id\/|translation=)RJ(?:\d{8}|\d{6})/i.test(href)) return "dlsite-work";
			return "other";
		}
		if (/(?:east|south|white|north|level|soul|snow|spring|summer)-plus\.net$/i.test(host)) return "south-plus";
		return "other";
	}
	function resolveActiveRjFromUrl(href = window.location.href) {
		let url;
		try {
			url = new URL(href);
		} catch {
			return null;
		}
		const floorMatch = url.pathname.match(/^\/([^/]+)\//);
		const floor = floorMatch ? floorMatch[1] : "maniax";
		const pathMatch = url.pathname.match(/\/product_id\/(RJ(?:\d{8}|\d{6}))/i);
		const pathRj = pathMatch ? pathMatch[1].toUpperCase() : "";
		const transParam = (url.searchParams.get("translation") || "").trim().toUpperCase();
		const translationRj = RJ_SINGLE_REGEX.test(transParam) ? transParam : "";
		const activeRj = translationRj || pathRj;
		if (!activeRj) return null;
		return {
			floor,
			pathRj: pathRj || activeRj,
			translationRj,
			activeRj
		};
	}
	var SETTINGS_KEY = "preen_helper_settings_v1";
	var DEFAULT_SETTINGS = {
		preenBaseUrl: "http://127.0.0.1:8765",
		preenToken: "",
		southPlusMirror: "south-plus.net",
		asmrMirror: "api.asmr-200.com",
		translateTitle: true,
		hoverPreviewEnabled: true,
		sfwBlur: false,
		openInBackground: true,
		bubblePos: {
			right: 24,
			bottom: 24
		}
	};
	function loadSettings() {
		try {
			const raw = _GM_getValue(SETTINGS_KEY, "");
			if (!raw) return {
				...DEFAULT_SETTINGS,
				bubblePos: { ...DEFAULT_SETTINGS.bubblePos }
			};
			const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
			return {
				...DEFAULT_SETTINGS,
				...parsed,
				bubblePos: {
					...DEFAULT_SETTINGS.bubblePos,
					...parsed.bubblePos ?? {}
				}
			};
		} catch {
			return {
				...DEFAULT_SETTINGS,
				bubblePos: { ...DEFAULT_SETTINGS.bubblePos }
			};
		}
	}
	var settings = (0, vue.reactive)(loadSettings());
	(0, vue.watch)(settings, (val) => {
		try {
			_GM_setValue(SETTINGS_KEY, JSON.stringify(val));
		} catch {}
	}, { deep: true });
	function getNormalizedBaseUrl() {
		let raw = settings.preenBaseUrl.trim();
		if (!raw) return DEFAULT_SETTINGS.preenBaseUrl;
		if (!/^https?:\/\//i.test(raw)) raw = `http://${raw}`;
		return raw.replace(/\/+$/, "").replace(/\/api\/v1$/i, "") || DEFAULT_SETTINGS.preenBaseUrl;
	}
	var PersistentLruCache = class {
		storageKey;
		maxEntries;
		entries = null;
		constructor(storageKey, maxEntries = 200) {
			this.storageKey = storageKey;
			this.maxEntries = maxEntries;
		}
		ensureLoaded() {
			if (this.entries) return this.entries;
			const map = new Map();
			try {
				const raw = _GM_getValue(this.storageKey, "");
				if (raw) {
					const list = JSON.parse(raw);
					const now = Date.now();
					for (const [k, entry] of list) if (entry && entry.expiresAt > now) map.set(k, entry);
				}
			} catch {}
			this.entries = map;
			return map;
		}
		persist() {
			if (!this.entries) return;
			try {
				_GM_setValue(this.storageKey, JSON.stringify(Array.from(this.entries.entries())));
			} catch {}
		}
		get(key) {
			const map = this.ensureLoaded();
			const entry = map.get(key);
			if (!entry) return void 0;
			if (entry.expiresAt <= Date.now()) {
				map.delete(key);
				this.persist();
				return;
			}
			map.delete(key);
			map.set(key, entry);
			return entry.value;
		}
		set(key, value, ttlMs) {
			const map = this.ensureLoaded();
			if (map.has(key)) map.delete(key);
			while (map.size >= this.maxEntries) {
				const oldestKey = map.keys().next().value;
				if (oldestKey === void 0) break;
				map.delete(oldestKey);
			}
			map.set(key, {
				value,
				expiresAt: Date.now() + ttlMs
			});
			this.persist();
		}
	};
	var HttpError = class extends Error {
		status;
		isCloudflare;
		constructor(message, status, isCloudflare = false) {
			super(message);
			this.status = status;
			this.isCloudflare = isCloudflare;
		}
	};
	var MAX_CONCURRENCY = 3;
	var DEFAULT_COOLDOWN_MS = 6e4;
	var activeCount = 0;
	var waitingQueue = [];
	var hostCooldownUntil = new Map();
	function pumpQueue() {
		while (activeCount < MAX_CONCURRENCY && waitingQueue.length > 0) {
			const next = waitingQueue.shift();
			if (next) {
				activeCount++;
				next();
			}
		}
	}
	function acquireSlot() {
		if (activeCount < MAX_CONCURRENCY) {
			activeCount++;
			return Promise.resolve();
		}
		return new Promise((resolve) => {
			waitingQueue.push(resolve);
		});
	}
	function releaseSlot() {
		activeCount = Math.max(0, activeCount - 1);
		pumpQueue();
	}
	function getHost(url) {
		try {
			return new URL(url).host.toLowerCase();
		} catch {
			return "";
		}
	}
	function isCloudflareChallenge(resp) {
		if (resp.status !== 403 && resp.status !== 429 && resp.status !== 503) return false;
		const headers = resp.responseHeaders.toLowerCase();
		if (headers.includes("cf-mitigated: challenge")) return true;
		if ((headers.includes("server: cloudflare") || headers.includes("cf-ray:")) && (resp.responseText.includes("cf-chl") || resp.responseText.includes("Just a moment"))) return true;
		return false;
	}
	async function gmRequest(url, options = {}) {
		const host = getHost(url);
		const until = hostCooldownUntil.get(host) ?? 0;
		if (Date.now() < until) throw new HttpError(`Host ${host} in cooldown`, 429, true);
		if (!options.skipQueue) await acquireSlot();
		try {
			const resp = await new Promise((resolve, reject) => {
				_GM_xmlhttpRequest({
					method: options.method ?? "GET",
					url,
					headers: options.headers,
					timeout: options.timeoutMs ?? 1e4,
					onload: (r) => {
						resolve({
							status: r.status,
							responseText: r.responseText ?? "",
							responseHeaders: r.responseHeaders ?? "",
							finalUrl: r.finalUrl ?? url
						});
					},
					onerror: (r) => {
						const errObj = r;
						const detail = errObj?.error || errObj?.statusText || (errObj?.status ? `status ${errObj.status}` : "network/blocked");
						console.warn(`[preen-helper] GM_xmlhttpRequest onerror for ${url}:`, r);
						reject(new HttpError(`请求失败 (${detail})`, errObj?.status ?? 0));
					},
					ontimeout: () => {
						console.warn(`[preen-helper] GM_xmlhttpRequest timeout for ${url}`);
						reject(new HttpError(`请求超时`, 0));
					}
				});
			});
			if (isCloudflareChallenge(resp)) {
				hostCooldownUntil.set(host, Date.now() + DEFAULT_COOLDOWN_MS);
				throw new HttpError(`Cloudflare challenge on ${host}`, resp.status, true);
			}
			if (resp.status === 429) {
				hostCooldownUntil.set(host, Date.now() + DEFAULT_COOLDOWN_MS);
				throw new HttpError(`Rate limited on ${host}`, 429, false);
			}
			return resp;
		} finally {
			if (!options.skipQueue) releaseSlot();
		}
	}
	async function gmGetJson(url, options = {}) {
		const resp = await gmRequest(url, {
			...options,
			headers: {
				Accept: "application/json",
				...options.headers ?? {}
			}
		});
		if (resp.status === 404 || resp.status === 405) return {
			status: resp.status,
			data: null
		};
		if (resp.status < 200 || resp.status >= 300) throw new HttpError(`HTTP ${resp.status} from ${url}`, resp.status);
		try {
			return {
				status: resp.status,
				data: JSON.parse(resp.responseText)
			};
		} catch {
			throw new HttpError(`Invalid JSON from ${url}`, resp.status);
		}
	}
	var LIBRARIES_CACHE_TTL_MS = 3e5;
	var librariesCache = null;
	var librariesInFlight = null;
	var librariesInFlightKey = "";
	var offlineKey = null;
	function buildLibrariesCacheKey() {
		return `${getNormalizedBaseUrl()}|${settings.preenToken.trim()}`;
	}
	async function fetchPreenLibrariesMap(forceRefresh = false) {
		const baseUrl = getNormalizedBaseUrl();
		const cacheKey = buildLibrariesCacheKey();
		if (!forceRefresh && librariesCache && librariesCache.cacheKey === cacheKey && Date.now() - librariesCache.fetchedAt < LIBRARIES_CACHE_TTL_MS) return librariesCache.byId;
		if (!forceRefresh && librariesInFlight && librariesInFlightKey === cacheKey) return librariesInFlight;
		const req = (async () => {
			try {
				const { data } = await gmGetJson(`${baseUrl}/api/v1/libraries`, {
					headers: buildAuthHeaders(),
					timeoutMs: 4e3,
					skipQueue: true
				});
				const byId = new Map();
				for (const lib of data?.libraries ?? []) {
					if (!lib?.id) continue;
					const displayName = lib.name?.trim() || lib.root_path?.split(/[\\/]/).filter(Boolean).pop() || lib.id;
					byId.set(lib.id, displayName);
				}
				librariesCache = {
					cacheKey,
					fetchedAt: Date.now(),
					byId
				};
				return byId;
			} catch {
				return new Map();
			}
		})();
		librariesInFlight = req;
		librariesInFlightKey = cacheKey;
		try {
			return await req;
		} finally {
			if (librariesInFlight === req) {
				librariesInFlight = null;
				librariesInFlightKey = "";
			}
		}
	}
	async function resolvePreenLibraryName(libraryId) {
		if (!libraryId) return null;
		const cacheKey = buildLibrariesCacheKey();
		const hadWarmCache = Boolean(librariesCache && librariesCache.cacheKey === cacheKey && Date.now() - librariesCache.fetchedAt < LIBRARIES_CACHE_TTL_MS);
		let map = await fetchPreenLibrariesMap(false);
		let name = map.get(libraryId);
		if (!name && hadWarmCache) {
			map = await fetchPreenLibrariesMap(true);
			name = map.get(libraryId);
		}
		return name ?? null;
	}
	function buildAuthHeaders() {
		const token = settings.preenToken.trim();
		return token ? { Authorization: `Bearer ${token}` } : {};
	}
	async function checkPreenHealth() {
		librariesCache = null;
		const baseUrl = getNormalizedBaseUrl();
		try {
			const { data } = await gmGetJson(`${baseUrl}/api/v1/health`, {
				headers: buildAuthHeaders(),
				timeoutMs: 4e3,
				skipQueue: true
			});
			if (data?.ok) offlineKey = null;
			return data ?? {
				ok: false,
				error: "空响应"
			};
		} catch (err) {
			return {
				ok: false,
				error: err instanceof Error ? err.message : "连接失败"
			};
		}
	}
	async function probePreenWork(rawRj) {
		const canonicalRj = toCanonicalRj(rawRj);
		const baseUrl = getNormalizedBaseUrl();
		const connectionKey = buildLibrariesCacheKey();
		const offlineResult = {
			status: "offline",
			canonicalRj,
			exactWork: null,
			chainHeldRj: null,
			chainWorks: [],
			rating: null,
			favorite: false,
			listeningState: null
		};
		if (offlineKey === connectionKey) return offlineResult;
		try {
			const { data } = await gmGetJson(`${baseUrl}/api/v1/works?q=${encodeURIComponent(canonicalRj)}&limit=20`, {
				headers: buildAuthHeaders(),
				timeoutMs: 5e3,
				skipQueue: true
			});
			const ALLOWED_CHAIN_LANGS = new Set([
				"JPN",
				"CHI_HANS",
				"CHI_HANT"
			]);
			const works = data?.works ?? [];
			const exact = works.find((w) => w.rj.toUpperCase() === canonicalRj) ?? null;
			const heldOthers = works.filter((w) => {
				if (w.rj.toUpperCase() === canonicalRj || w.copy_count <= 0) return false;
				if (w.language && !ALLOWED_CHAIN_LANGS.has(w.language.toUpperCase())) return false;
				return true;
			});
			const heldOther = heldOthers[0] ?? null;
			if (exact && exact.copy_count > 0) return {
				status: "held",
				canonicalRj,
				exactWork: exact,
				chainHeldRj: heldOther?.rj ?? null,
				chainWorks: heldOthers,
				rating: exact.rating,
				favorite: exact.favorite,
				listeningState: exact.listening?.state ?? null
			};
			if (heldOther) return {
				status: "chain-held",
				canonicalRj,
				exactWork: exact,
				chainHeldRj: heldOther.rj,
				chainWorks: heldOthers,
				rating: exact?.rating ?? heldOther.rating,
				favorite: exact?.favorite ?? heldOther.favorite,
				listeningState: exact?.listening?.state ?? heldOther.listening?.state ?? null
			};
			return {
				status: "uncollected",
				canonicalRj,
				exactWork: exact,
				chainHeldRj: null,
				chainWorks: [],
				rating: exact?.rating ?? null,
				favorite: exact?.favorite ?? false,
				listeningState: exact?.listening?.state ?? null
			};
		} catch (err) {
			if (err instanceof HttpError && err.status === 0) offlineKey = connectionKey;
			return offlineResult;
		}
	}
	async function probePreenRelatedEditions(baseResult, relatedRjs) {
		if (baseResult.status !== "uncollected" || relatedRjs.length === 0) return baseResult;
		const seen = new Set([baseResult.canonicalRj]);
		const candidates = [];
		for (const r of relatedRjs) {
			if (!isValidRj(r)) continue;
			const c = toCanonicalRj(r);
			if (!seen.has(c)) {
				seen.add(c);
				candidates.push(c);
			}
		}
		if (candidates.length === 0) return baseResult;
		const subResults = await Promise.all(candidates.slice(0, 6).map((c) => probePreenWork(c)));
		const heldMap = new Map();
		for (const res of subResults) {
			if (res.exactWork && res.exactWork.copy_count > 0) heldMap.set(res.exactWork.rj.toUpperCase(), res.exactWork);
			for (const cw of res.chainWorks) if (cw.copy_count > 0) heldMap.set(cw.rj.toUpperCase(), cw);
		}
		const chainWorks = Array.from(heldMap.values());
		if (chainWorks.length === 0) return baseResult;
		const first = chainWorks[0];
		return {
			...baseResult,
			status: "chain-held",
			chainHeldRj: first.rj,
			chainWorks,
			rating: baseResult.rating ?? first.rating,
			favorite: baseResult.favorite || first.favorite,
			listeningState: baseResult.listeningState ?? first.listening?.state ?? null
		};
	}
	async function fetchPreenDlsiteProxy(rawRj) {
		const canonicalRj = toCanonicalRj(rawRj);
		const baseUrl = getNormalizedBaseUrl();
		try {
			const { data } = await gmGetJson(`${baseUrl}/api/v1/dlsite/${encodeURIComponent(canonicalRj)}`, {
				headers: buildAuthHeaders(),
				timeoutMs: 6e3,
				skipQueue: true
			});
			return data;
		} catch {
			return null;
		}
	}
	async function fetchPreenWorkDetail(rawRj) {
		const canonicalRj = toCanonicalRj(rawRj);
		const baseUrl = getNormalizedBaseUrl();
		try {
			const { data } = await gmGetJson(`${baseUrl}/api/v1/works/${encodeURIComponent(canonicalRj)}`, {
				headers: buildAuthHeaders(),
				timeoutMs: 4e3,
				skipQueue: true
			});
			return data;
		} catch {
			return null;
		}
	}
	async function resolveFirstLibraryNameFromDetail(detail) {
		return resolvePreenLibraryName(detail?.copies?.find((c) => Boolean(c.library_id))?.library_id);
	}
	async function resolveWorkFirstLibraryName(rawRj) {
		const [detail] = await Promise.all([fetchPreenWorkDetail(rawRj), fetchPreenLibrariesMap()]);
		return resolveFirstLibraryNameFromDetail(detail);
	}
	function buildPreenWorkWebUrl(rawRj) {
		const canonicalRj = toCanonicalRj(rawRj);
		return `${getNormalizedBaseUrl()}/works/${canonicalRj}`;
	}
	var LANG_LABEL_MAP = {
		JPN: "原作",
		CHI_HANS: "简中",
		CHI_HANT: "繁中"
	};
	var ALLOWED_ZH_LANGS = new Set(["CHI_HANS", "CHI_HANT"]);
	function formatLangOrRole(lang, role, fallback) {
		if (role === "original") return "原作";
		if (lang && LANG_LABEL_MAP[lang.toUpperCase()]) return LANG_LABEL_MAP[lang.toUpperCase()];
		if (role === "parent") return "父级";
		if (role === "child") return "子版";
		if (role === "edition_page") return "版本";
		if (role === "translation") return "翻译";
		return fallback || "关联";
	}
	function getEditionList(item) {
		const eds = item.language_editions;
		if (Array.isArray(eds)) return eds;
		if (eds && typeof eds === "object") return Object.values(eds);
		return [];
	}
	function buildGreedyChainFromDlsiteItem(item, selfCanonicalRj, resolvedParentOriginalRj) {
		const nodes = new Map();
		const related = new Set();
		const upsert = (code, roleLabel, trackRelated = true) => {
			if (!code) return;
			const upper = code.trim().toUpperCase();
			if (!isValidRj(upper)) return;
			const canonical = toCanonicalRj(upper);
			if (trackRelated && canonical !== selfCanonicalRj) related.add(canonical);
			if (nodes.has(canonical)) return;
			nodes.set(canonical, {
				rj: canonical,
				roleLabel,
				isCurrent: canonical === selfCanonicalRj,
				held: false
			});
		};
		const ti = item.translation_info;
		const edList = getEditionList(item);
		const selfLang = ti?.lang?.toUpperCase() || "";
		const origCode = ti?.original_workno || edList.find((e) => e?.lang?.toUpperCase() === "JPN")?.workno;
		const parentCode = ti?.parent_workno;
		const isOriginal = Boolean(ti?.is_original) || selfLang === "JPN";
		const isChild = !isOriginal && Boolean(ti?.is_child || parentCode && toCanonicalRj(parentCode) !== selfCanonicalRj && (!origCode || toCanonicalRj(parentCode) !== toCanonicalRj(origCode)));
		if (isOriginal) {
			upsert(selfCanonicalRj, "原作", false);
			for (const e of edList) {
				const lang = e?.lang?.toUpperCase() || "";
				if (ALLOWED_ZH_LANGS.has(lang)) upsert(e?.workno, LANG_LABEL_MAP[lang]);
			}
		} else if (isChild) {
			upsert(origCode || resolvedParentOriginalRj, "原作");
			upsert(parentCode, "父级");
			upsert(selfCanonicalRj, formatLangOrRole(selfLang, "translation", "翻译"), false);
		} else {
			upsert(origCode, "原作");
			upsert(selfCanonicalRj, ALLOWED_ZH_LANGS.has(selfLang) ? LANG_LABEL_MAP[selfLang] : "版本", false);
		}
		return {
			chainNodes: Array.from(nodes.values()),
			relatedRjs: Array.from(related)
		};
	}
	var TRAD_WORK_HINT_RE = /繁体中文|繁體中文|繁体|繁體/;
	function isTraditionalChineseWork(item) {
		if (item.translation_info?.lang?.toUpperCase() === "CHI_HANT") return true;
		if (item.options && /\bCHI_HANT\b/i.test(item.options)) return true;
		if (item.work_name && TRAD_WORK_HINT_RE.test(item.work_name)) return true;
		return false;
	}
	async function queryProductJson(reqCode, locale) {
		const { data } = await gmGetJson(`https://www.dlsite.com/maniax/api/=/product.json?workno=${encodeURIComponent(reqCode)}&locale=${locale}`);
		return Array.isArray(data) ? data[0] : void 0;
	}
	var ONE_DAY_MS = 864e5;
	var FIFTEEN_MIN_MS = 9e5;
	var previewCache = new PersistentLruCache("preen_helper_preview_cache_v4", 200);
	async function resolveOriginalCircle(item, canonicalRj, resolvedParentOrig) {
		const fallback = item.maker_name || "—";
		if (Boolean(item.translation_info?.is_original) || item.translation_info?.lang?.toUpperCase() === "JPN") return fallback;
		const origCode = item.translation_info?.original_workno || resolvedParentOrig || getEditionList(item).find((e) => e?.lang?.toUpperCase() === "JPN")?.workno;
		if (!origCode || !isValidRj(origCode)) return fallback;
		const origCanonical = toCanonicalRj(origCode);
		if (origCanonical === canonicalRj) return fallback;
		const cachedOrig = previewCache.get(origCanonical);
		if (cachedOrig && cachedOrig.circle && cachedOrig.circle !== "—") return cachedOrig.circle;
		try {
			return (await queryProductJson(toRequestCode(origCode), "ja_JP"))?.maker_name || fallback;
		} catch {
			return fallback;
		}
	}
	function normalizeImageUrl(url) {
		if (!url) return "";
		if (url.startsWith("//")) return `https:${url}`;
		return url;
	}
	function toDlsiteThumb360(url) {
		const normalized = normalizeImageUrl(url);
		if (!normalized) return "";
		return normalized.replace(/^https:\/\/img\.dlsite\.jp\/modpub\/(images2\/.+_img_main)\.jpg$/i, "https://img.dlsite.jp/resize/$1_360x360.jpg");
	}
	async function queryProductAjaxFallback(reqCode, locale) {
		try {
			const { data } = await gmGetJson(`https://www.dlsite.com/maniax/product/info/ajax?product_id=${encodeURIComponent(reqCode)}&cdn_cache_min=1&locale=${locale}`);
			const entry = data?.[reqCode] ?? (data ? Object.values(data)[0] : void 0);
			if (!entry?.work_name) return null;
			return {
				rawRj: reqCode,
				canonicalRj: toCanonicalRj(reqCode),
				title: entry.work_name,
				circle: entry.maker_name || "—",
				releaseDate: (entry.regist_date || "").slice(0, 10) || "—",
				cvs: [],
				tags: [],
				coverUrl: toDlsiteThumb360(entry.work_image),
				source: "dlsite"
			};
		} catch {
			return null;
		}
	}
	async function fetchDlsiteStatic(rawRj) {
		const canonicalRj = toCanonicalRj(rawRj);
		const reqCode = toRequestCode(rawRj);
		const cached = previewCache.get(canonicalRj);
		if (cached) return {
			...cached,
			rawRj
		};
		try {
			let item = await queryProductJson(reqCode, "zh_CN");
			if (item && isTraditionalChineseWork(item)) {
				const twItem = await queryProductJson(reqCode, "zh_TW");
				if (twItem && twItem.work_name) item = twItem;
			}
			if (!item || !item.work_name) {
				const ajaxFallback = await queryProductAjaxFallback(reqCode, "zh_CN");
				if (ajaxFallback) {
					const result = {
						...ajaxFallback,
						rawRj
					};
					previewCache.set(canonicalRj, result, ONE_DAY_MS);
					return result;
				}
				const notFoundMeta = {
					rawRj,
					canonicalRj,
					title: `${rawRj} (未找到)`,
					circle: "—",
					releaseDate: "—",
					cvs: [],
					tags: [],
					coverUrl: "",
					source: "none",
					notFound: true
				};
				previewCache.set(canonicalRj, notFoundMeta, FIFTEEN_MIN_MS);
				return notFoundMeta;
			}
			let resolvedParentOrig;
			const pCode = item.translation_info?.parent_workno;
			if (pCode && isValidRj(pCode) && !item.translation_info?.is_original && !item.translation_info?.original_workno) try {
				resolvedParentOrig = (await queryProductJson(toRequestCode(pCode), "zh_CN"))?.translation_info?.original_workno;
			} catch {}
			let { chainNodes, relatedRjs } = buildGreedyChainFromDlsiteItem(item, canonicalRj, resolvedParentOrig);
			if ((Boolean(item.translation_info?.is_original) || item.translation_info?.lang?.toUpperCase() === "JPN") && relatedRjs.length > 0) {
				const existingSet = await verifyEditionsExistBatch(relatedRjs);
				if (existingSet) {
					chainNodes = chainNodes.filter((n) => n.isCurrent || existingSet.has(n.rj));
					relatedRjs = relatedRjs.filter((r) => existingSet.has(r));
				}
			}
			const circle = await resolveOriginalCircle(item, canonicalRj, resolvedParentOrig);
			const meta = {
				rawRj,
				canonicalRj,
				title: item.work_name,
				circle,
				releaseDate: (item.regist_date || "").slice(0, 10) || "—",
				cvs: (item.creaters?.voice_by ?? []).map((v) => v.name?.trim() || "").filter(Boolean),
				tags: (item.genres ?? []).map((g) => g.name?.trim() || "").filter(Boolean).slice(0, 8),
				coverUrl: normalizeImageUrl(item.image_thumb_touch || item.image_thumb || item.image_main?.url),
				relatedRjs,
				chainNodes,
				source: "dlsite"
			};
			previewCache.set(canonicalRj, meta, ONE_DAY_MS);
			return meta;
		} catch (err) {
			const isCf = err instanceof HttpError && err.isCloudflare;
			const detail = err instanceof Error ? err.message : String(err);
			console.warn(`[preen-helper] fetchDlsiteStatic failed for ${rawRj}:`, err);
			if (!isCf) {
				const ajaxFallback = await queryProductAjaxFallback(reqCode, "zh_CN");
				if (ajaxFallback) {
					const result = {
						...ajaxFallback,
						rawRj
					};
					previewCache.set(canonicalRj, result, ONE_DAY_MS);
					return result;
				}
			}
			return {
				rawRj,
				canonicalRj,
				title: isCf ? "DLsite 需要人机验证" : `${rawRj} 获取失败`,
				circle: "—",
				releaseDate: "—",
				cvs: [],
				tags: [],
				coverUrl: "",
				source: "none",
				cloudflareBlocked: isCf,
				errorDetail: detail
			};
		}
	}
	async function verifyEditionsExistBatch(canonicalRjs) {
		if (canonicalRjs.length === 0) return new Set();
		const reqPairs = canonicalRjs.map((c) => ({
			canonical: c,
			req: toRequestCode(c)
		}));
		const query = reqPairs.map((p) => p.req).join(",");
		try {
			const { data } = await gmGetJson(`https://www.dlsite.com/maniax/product/info/ajax?product_id=${encodeURIComponent(query)}&cdn_cache_min=1`);
			if (!data || typeof data !== "object") return null;
			const valid = new Set();
			for (const { canonical, req } of reqPairs) {
				const entry = data[req] ?? data[canonical];
				if (entry && (entry.work_name || entry.is_sale !== void 0)) valid.add(canonical);
			}
			return valid;
		} catch {
			return null;
		}
	}
	function applyPreenStatusToChain(nodes, preen) {
		const heldSet = new Set();
		if (preen.exactWork && preen.exactWork.copy_count > 0) heldSet.add(preen.exactWork.rj.toUpperCase());
		for (const cw of preen.chainWorks) if (cw.copy_count > 0) heldSet.add(cw.rj.toUpperCase());
		return nodes.map((n) => ({
			...n,
			held: n.held || heldSet.has(n.rj.toUpperCase())
		}));
	}
	function buildChainFromPreenDetail(detail, selfCanonicalRj, preen) {
		if (!detail) return [];
		const nodes = new Map();
		const addNode = (rj, roleLabel, held = false) => {
			if (!rj || !isValidRj(rj)) return;
			const c = toCanonicalRj(rj);
			const prev = nodes.get(c);
			if (prev) {
				prev.held = prev.held || held;
				return;
			}
			nodes.set(c, {
				rj: c,
				roleLabel,
				isCurrent: c === selfCanonicalRj,
				held
			});
		};
		const role = detail.relation?.role;
		const selfLang = detail.language?.toUpperCase() || "";
		const origRj = detail.relation?.original_rj;
		const parentRj = detail.relation?.parent_rj;
		const isOriginal = role === "original" || selfLang === "JPN";
		const isChild = !isOriginal && (role === "child" || role === "translation" || Boolean(parentRj) && Boolean(origRj) && toCanonicalRj(parentRj) !== toCanonicalRj(origRj));
		if (isOriginal) {
			addNode(selfCanonicalRj, "原作", detail.copy_count > 0);
			for (const slot of detail.edition_tree ?? []) {
				const lang = slot.language.toUpperCase();
				if (ALLOWED_ZH_LANGS.has(lang) && slot.root?.rj) addNode(slot.root.rj, LANG_LABEL_MAP[lang], slot.root.held);
			}
		} else if (isChild) {
			const origNode = detail.relation_nodes?.find((n) => n.role === "original");
			const parentNode = detail.relation_nodes?.find((n) => n.rj === parentRj);
			addNode(origRj || origNode?.rj, "原作", origNode?.held ?? false);
			addNode(parentRj, "父级", parentNode?.held ?? false);
			addNode(selfCanonicalRj, formatLangOrRole(selfLang, role, "翻译"), detail.copy_count > 0);
		} else {
			const origNode = detail.relation_nodes?.find((n) => n.role === "original");
			const jpnSlot = detail.edition_tree?.find((s) => s.language.toUpperCase() === "JPN");
			addNode(origRj || origNode?.rj || jpnSlot?.root?.rj, "原作", origNode?.held ?? jpnSlot?.root?.held ?? false);
			addNode(selfCanonicalRj, ALLOWED_ZH_LANGS.has(selfLang) ? LANG_LABEL_MAP[selfLang] : "版本", detail.copy_count > 0);
		}
		return applyPreenStatusToChain(Array.from(nodes.values()), preen);
	}
	async function resolveUncollectedPreview(rawRj, preen) {
		const proxyDto = preen.status === "offline" ? null : await fetchPreenDlsiteProxy(rawRj);
		if (proxyDto?.title) {
			const canonicalRj = toCanonicalRj(rawRj);
			const treeNodes = (proxyDto.edition_tree ?? []).flatMap((s) => [s.root, ...s.translations]);
			const finalPreen = await probePreenRelatedEditions(preen, treeNodes.filter((n) => n.held).map((n) => n.rj));
			return {
				preen: finalPreen,
				meta: {
					rawRj,
					canonicalRj,
					title: proxyDto.title,
					circle: proxyDto.circle || "—",
					releaseDate: proxyDto.release_date || "—",
					cvs: proxyDto.voice_actors.map((v) => v.name),
					tags: proxyDto.source_tags.map((t) => t.name).slice(0, 8),
					coverUrl: toDlsiteThumb360(proxyDto.cover_url ?? void 0),
					chainNodes: buildChainFromPreenDetail({
						...proxyDto,
						relation_nodes: treeNodes,
						copy_count: preen.exactWork?.copy_count ?? 0
					}, canonicalRj, finalPreen),
					source: "preen-proxy"
				}
			};
		}
		const meta = await fetchDlsiteStatic(rawRj);
		const finalPreen = await probePreenRelatedEditions(preen, meta.relatedRjs ?? []);
		return {
			preen: finalPreen,
			meta: {
				...meta,
				chainNodes: applyPreenStatusToChain(meta.chainNodes ?? [], finalPreen)
			}
		};
	}
	async function resolveWorkPreview(rawRj) {
		const canonicalRj = toCanonicalRj(rawRj);
		const preen = await probePreenWork(rawRj);
		if (preen.exactWork && preen.exactWork.title) {
			const w = preen.exactWork;
			const baseUrl = getNormalizedBaseUrl();
			const coverUrl = w.local_cover ? `${baseUrl}/api/v1/works/${canonicalRj}/copies/${w.local_cover.copy_id}/cover` : toDlsiteThumb360(w.cover_url);
			const shouldResolveLibrary = preen.status === "held" || preen.status === "chain-held";
			const [detail] = await Promise.all([fetchPreenWorkDetail(rawRj), shouldResolveLibrary ? fetchPreenLibrariesMap() : Promise.resolve(null)]);
			let libraryName = shouldResolveLibrary ? await resolveFirstLibraryNameFromDetail(detail) : null;
			if (!libraryName && preen.status === "chain-held" && preen.chainHeldRj) libraryName = await resolveWorkFirstLibraryName(preen.chainHeldRj);
			let chainNodes = buildChainFromPreenDetail(detail, canonicalRj, preen);
			const unheldCandidates = chainNodes.filter((n) => !n.isCurrent && !n.held).map((n) => n.rj);
			if ((detail?.relation?.role === "original" || detail?.language?.toUpperCase() === "JPN") && unheldCandidates.length > 0) {
				const existingSet = await verifyEditionsExistBatch(unheldCandidates);
				if (existingSet) chainNodes = chainNodes.filter((n) => n.isCurrent || n.held || existingSet.has(n.rj));
			}
			return {
				preen: {
					...preen,
					libraryName
				},
				meta: {
					rawRj,
					canonicalRj,
					title: w.title,
					circle: w.circle || "—",
					releaseDate: w.release_date || "—",
					cvs: [],
					tags: (w.user_tags ?? []).map((t) => t.name),
					coverUrl,
					chainNodes,
					source: "preen"
				}
			};
		}
		const { meta, preen: finalPreen } = await resolveUncollectedPreview(rawRj, preen);
		const libTargetRj = finalPreen.status === "held" ? canonicalRj : finalPreen.status === "chain-held" ? finalPreen.chainHeldRj : null;
		const libraryName = libTargetRj ? await resolveWorkFirstLibraryName(libTargetRj) : null;
		return {
			preen: {
				...finalPreen,
				libraryName
			},
			meta
		};
	}
	var editionGroupCache = new Map();
	async function queryProductAjaxInfo(floor, rawRj) {
		if (!isValidRj(rawRj)) return null;
		const reqId = toRequestCode(rawRj);
		try {
			const { data } = await gmGetJson(`https://www.dlsite.com/${encodeURIComponent(floor)}/product/info/ajax?product_id=${encodeURIComponent(reqId)}&cdn_cache_min=1&locale=zh_CN`);
			if (!data) return null;
			return data[reqId] ?? Object.values(data)[0] ?? null;
		} catch {
			return null;
		}
	}
	function extractChildrenFromAjaxEntry(entry, parentCanonical) {
		if (!entry) return [];
		const result = [];
		const seen = new Set([parentCanonical]);
		if (Array.isArray(entry.translators)) for (const tr of entry.translators) {
			const pid = tr?.product_id?.trim().toUpperCase() || "";
			if (!pid || !isValidRj(pid)) continue;
			const canonical = toCanonicalRj(pid);
			if (seen.has(canonical)) continue;
			seen.add(canonical);
			const translator = tr.maker_name?.trim() || void 0;
			result.push({
				rj: toRequestCode(canonical),
				translator
			});
		}
		if (Array.isArray(entry.translation_info?.child_worknos)) for (const rawChild of entry.translation_info.child_worknos) {
			const code = rawChild?.trim().toUpperCase() || "";
			if (!code || !isValidRj(code)) continue;
			const canonical = toCanonicalRj(code);
			if (seen.has(canonical)) continue;
			seen.add(canonical);
			result.push({ rj: toRequestCode(canonical) });
		}
		return result;
	}
	async function fetchDlsiteEditionGroup(floor, pathRj, translationRj = "") {
		if (!isValidRj(pathRj)) return null;
		const pathCanonical = toCanonicalRj(pathRj);
		if (editionGroupCache.has(pathCanonical)) return editionGroupCache.get(pathCanonical) ?? null;
		const entry = await queryProductAjaxInfo(floor, pathRj);
		if (!entry) return null;
		const rawParent = entry.translation_info?.parent_workno;
		if (entry.translation_info?.is_child && rawParent && isValidRj(rawParent) && toCanonicalRj(rawParent) !== pathCanonical) {
			const parentCanonical = toCanonicalRj(rawParent);
			const parentCode = toRequestCode(parentCanonical);
			let group = editionGroupCache.get(parentCanonical);
			if (group === void 0) {
				const parentEntry = await queryProductAjaxInfo(floor, parentCode);
				if (!parentEntry) return null;
				const children = extractChildrenFromAjaxEntry(parentEntry, parentCanonical);
				if (!children.some((c) => toCanonicalRj(c.rj) === pathCanonical)) children.push({
					rj: toRequestCode(pathCanonical),
					translator: entry.maker_name?.trim() || void 0
				});
				group = {
					parentRj: parentCode,
					children
				};
				editionGroupCache.set(parentCanonical, group);
			} else if (group && !group.children.some((c) => toCanonicalRj(c.rj) === pathCanonical)) group.children.push({
				rj: toRequestCode(pathCanonical),
				translator: entry.maker_name?.trim() || void 0
			});
			if (group) editionGroupCache.set(pathCanonical, group);
			return group ?? null;
		}
		const hasValidTranslation = Boolean(translationRj && isValidRj(translationRj) && toCanonicalRj(translationRj) !== pathCanonical);
		if (entry.translation_info?.is_parent || (entry.translators?.length ?? 0) > 0 || (entry.translation_info?.child_worknos?.length ?? 0) > 0 || hasValidTranslation) {
			const parentCode = toRequestCode(pathCanonical);
			const children = extractChildrenFromAjaxEntry(entry, pathCanonical);
			if (hasValidTranslation) {
				const transCanonical = toCanonicalRj(translationRj);
				if (!children.some((c) => toCanonicalRj(c.rj) === transCanonical)) children.push({ rj: toRequestCode(transCanonical) });
			}
			const group = children.length > 0 ? {
				parentRj: parentCode,
				children
			} : null;
			editionGroupCache.set(pathCanonical, group);
			return group;
		}
		editionGroupCache.set(pathCanonical, null);
		return null;
	}
	function buildDlsiteSearchTargets(group, activeRj, fallbackPathRj, fallbackTranslationRj, domChildRjs = []) {
		if (!isValidRj(activeRj)) return [];
		const activeCanonical = toCanonicalRj(activeRj);
		const rawParent = group?.parentRj || fallbackPathRj;
		if (!rawParent || !isValidRj(rawParent)) return [];
		const parentCanonical = toCanonicalRj(rawParent);
		const parentRj = toRequestCode(parentCanonical);
		const childMap = new Map();
		for (const child of group?.children ?? []) {
			if (!isValidRj(child.rj)) continue;
			const cCanonical = toCanonicalRj(child.rj);
			if (cCanonical === parentCanonical || childMap.has(cCanonical)) continue;
			childMap.set(cCanonical, {
				rj: toRequestCode(cCanonical),
				translator: child.translator
			});
		}
		for (const extra of [fallbackTranslationRj, ...domChildRjs]) {
			if (!extra || !isValidRj(extra)) continue;
			const cCanonical = toCanonicalRj(extra);
			if (cCanonical === parentCanonical || childMap.has(cCanonical)) continue;
			childMap.set(cCanonical, { rj: toRequestCode(cCanonical) });
		}
		const children = Array.from(childMap.values());
		if (children.length === 0) return [];
		return [{
			rj: parentRj,
			role: "parent",
			badge: "父级",
			isCurrent: parentCanonical === activeCanonical
		}, ...children.map((child, idx) => ({
			rj: child.rj,
			role: "child",
			badge: children.length > 1 ? `译版${idx + 1}` : "译版",
			translator: child.translator,
			isCurrent: toCanonicalRj(child.rj) === activeCanonical
		}))];
	}
	async function fetchDlsiteTraditionalTitle(floor, productId, translationId) {
		const reqId = toRequestCode(productId);
		try {
			const { data } = await gmGetJson(`https://www.dlsite.com/${encodeURIComponent(floor)}/product/info/ajax?product_id=${encodeURIComponent(reqId)}&cdn_cache_min=1&locale=zh_TW`);
			if (!data) return null;
			const item = data[reqId] ?? Object.values(data)[0];
			if (!item) return null;
			if (translationId && Array.isArray(item.translators)) {
				const targetReq = toRequestCode(translationId);
				const matched = item.translators.find((t) => t.product_id?.toUpperCase() === translationId.toUpperCase() || t.product_id?.toUpperCase() === targetReq);
				if (matched?.work_name) return matched.work_name;
			}
			if (Array.isArray(item.translators)) {
				const hant = item.translators.find((t) => t.translation_info?.lang === "CHI_HANT");
				if (hant?.work_name) return hant.work_name;
			}
			return item.work_name ?? null;
		} catch {
			return null;
		}
	}
	var _hoisted_1$1 = {
		key: 0,
		class: "ph-ticker"
	};
	var _hoisted_2$1 = { class: "ph-tk-id" };
	var _hoisted_3$1 = {
		key: 1,
		class: "ph-tk-pill is-held"
	};
	var _hoisted_4$1 = {
		key: 1,
		class: "ph-dock"
	};
	var _hoisted_5$1 = { class: "ph-rail" };
	var _hoisted_6$1 = { class: "ph-stack" };
	var _hoisted_7$1 = { class: "ph-sh-mode" };
	var _hoisted_8$1 = { class: "ph-mono" };
	var _hoisted_9$1 = {
		key: 0,
		class: "ph-commands"
	};
	var _hoisted_10$1 = { class: "ph-telemetry-box" };
	var _hoisted_11$1 = { class: "ph-tel-row" };
	var _hoisted_12$1 = { class: "ph-tel-row" };
	var _hoisted_13$1 = {
		key: 0,
		class: "ph-tel-sub"
	};
	var _hoisted_14$1 = {
		key: 1,
		class: "ph-tel-sub"
	};
	var _hoisted_15$1 = {
		key: 0,
		class: "ph-target-box"
	};
	var _hoisted_16$1 = { class: "ph-target-list" };
	var _hoisted_17$1 = ["title", "onClick"];
	var _hoisted_18$1 = { class: "ph-target-row-left" };
	var _hoisted_19$1 = { class: "ph-target-badge" };
	var _hoisted_20$1 = { class: "ph-mono ph-target-rj" };
	var _hoisted_21$1 = {
		key: 0,
		class: "ph-target-translator"
	};
	var _hoisted_22$1 = { class: "ph-target-row-right" };
	var _hoisted_23 = {
		key: 0,
		class: "ph-target-page"
	};
	var _hoisted_24 = { class: "ph-target-dot" };
	var _hoisted_25 = ["disabled"];
	var _hoisted_26 = {
		key: 1,
		class: "ph-commands"
	};
	var _hoisted_27 = ["disabled"];
	var _hoisted_28 = {
		key: 0,
		class: "ph-telemetry-box"
	};
	var _hoisted_29 = { class: "ph-tel-row" };
	var _hoisted_30 = { class: "ph-tel-sub" };
	var _hoisted_31 = { class: "ph-tel-sub" };
	var _hoisted_32 = {
		key: 1,
		style: {
			"display": "grid",
			"grid-template-columns": "1fr 1fr",
			"gap": "6px"
		}
	};
	var _hoisted_33 = ["disabled"];
	var _hoisted_34 = {
		key: 2,
		class: "ph-commands"
	};
	var _hoisted_35 = { class: "ph-field" };
	var _hoisted_36 = { class: "ph-field" };
	var _hoisted_37 = { class: "ph-field" };
	var _hoisted_38 = ["value"];
	var _hoisted_39 = { class: "ph-field" };
	var _hoisted_40 = ["value"];
	var _hoisted_41 = { class: "ph-check" };
	var _hoisted_42 = { class: "ph-check" };
	var _hoisted_43 = { class: "ph-check" };
	var _hoisted_44 = { class: "ph-check" };
	var _hoisted_45 = {
		key: 3,
		class: "ph-toast ph-mono"
	};
	var BubbleDock_default = (0, vue.defineComponent)({
		__name: "BubbleDock",
		props: {
			siteContext: {},
			activeRj: {},
			selectedRj: {},
			searchTargets: {},
			preenResult: {},
			asmrResult: {},
			toast: {}
		},
		emits: [
			"copyRj",
			"searchSouthPlus",
			"selectTarget",
			"openAsmr",
			"openPreen",
			"openDlsite",
			"openUrl",
			"reprobe"
		],
		setup(__props, { expose: __expose, emit: __emit }) {
			const props = __props;
			const emit = __emit;
			const expanded = (0, vue.ref)(false);
			const activeTab = (0, vue.ref)(props.siteContext === "south-plus" ? "lookup" : "main");
			const manualRjInput = (0, vue.ref)("");
			const manualLoading = (0, vue.ref)(false);
			const manualResult = (0, vue.ref)(null);
			const healthText = (0, vue.ref)("点击检测");
			async function runHealthCheck() {
				healthText.value = "检测中...";
				const res = await checkPreenHealth();
				if (res.ok) {
					healthText.value = `在线 (${res.version ?? "ok"})`;
					if (props.siteContext === "dlsite-work") emit("reprobe");
				} else healthText.value = `离线${res.error ? ` (${res.error})` : ""}`;
			}
			async function runManualLookup() {
				const val = manualRjInput.value.trim().toUpperCase();
				if (!isValidRj(val)) return;
				manualLoading.value = true;
				try {
					manualResult.value = await resolveWorkPreview(val);
				} finally {
					manualLoading.value = false;
				}
			}
			function statusText(status) {
				if (status === "held") return "已持有";
				if (status === "chain-held") return "同链持有";
				if (status === "offline") return "离线";
				if (status === "uncollected") return "未收录";
				return "查询中";
			}
			let dragging = false;
			let startX = 0;
			let startY = 0;
			let startRight = 0;
			let startBottom = 0;
			function onDragStart(e) {
				if (e.button !== 0) return;
				dragging = true;
				startX = e.clientX;
				startY = e.clientY;
				startRight = settings.bubblePos.right;
				startBottom = settings.bubblePos.bottom;
				window.addEventListener("mousemove", onDragMove);
				window.addEventListener("mouseup", onDragEnd);
			}
			function onDragMove(e) {
				if (!dragging) return;
				const dx = e.clientX - startX;
				const dy = e.clientY - startY;
				settings.bubblePos.right = Math.max(8, Math.min(window.innerWidth - 120, startRight - dx));
				settings.bubblePos.bottom = Math.max(8, Math.min(window.innerHeight - 60, startBottom - dy));
			}
			function onDragEnd() {
				dragging = false;
				window.removeEventListener("mousemove", onDragMove);
				window.removeEventListener("mouseup", onDragEnd);
			}
			(0, vue.onUnmounted)(onDragEnd);
			const anchorStyle = (0, vue.computed)(() => ({
				right: `${settings.bubblePos.right}px`,
				bottom: `${settings.bubblePos.bottom}px`
			}));
			const preenShort = (0, vue.computed)(() => {
				const s = props.preenResult?.status;
				if (s === "held") return "已持有";
				if (s === "chain-held") return "同链";
				if (s === "offline") return "离线";
				if (!s) return "...";
				return "未收录";
			});
			const preenLabel = (0, vue.computed)(() => {
				const s = props.preenResult?.status;
				if (s === "held") return "● 已持有";
				if (s === "chain-held") return "◐ 同链持有";
				if (s === "offline") return "✕ Preen 离线";
				if (!s) return "查询中...";
				return "○ 未收录";
			});
			const canOpenPreen = (0, vue.computed)(() => {
				const s = props.preenResult?.status;
				return s === "held" || s === "chain-held";
			});
			const effectiveRj = (0, vue.computed)(() => (props.selectedRj || props.activeRj).trim());
			function safeCanonical(rj) {
				const clean = rj.trim();
				if (!clean || !isValidRj(clean)) return clean.toUpperCase();
				return toCanonicalRj(clean);
			}
			function isTargetSelected(rj) {
				const eff = effectiveRj.value;
				if (!eff) return false;
				return safeCanonical(rj) === safeCanonical(eff);
			}
			const asmrOpenUrl = (0, vue.computed)(() => {
				const eff = effectiveRj.value;
				if (!eff) return "https://www.asmr.one/";
				const effCanon = safeCanonical(eff);
				if (props.asmrResult?.rj && safeCanonical(props.asmrResult.rj) === effCanon) return props.asmrResult.workUrl;
				return `https://www.asmr.one/work/${isValidRj(eff) ? toRequestCode(eff) : eff}`;
			});
			const preenOpenRj = (0, vue.computed)(() => {
				const eff = effectiveRj.value;
				const pr = props.preenResult;
				if (!pr || !eff) return eff;
				const effCanon = safeCanonical(eff);
				if (pr.exactWork && pr.exactWork.copy_count > 0 && safeCanonical(pr.exactWork.rj) === effCanon) return pr.exactWork.rj;
				const chainMatch = pr.chainWorks.find((w) => w.copy_count > 0 && safeCanonical(w.rj) === effCanon);
				if (chainMatch) return chainMatch.rj;
				if (pr.exactWork && pr.exactWork.copy_count > 0) return pr.exactWork.rj;
				return pr.chainHeldRj || eff;
			});
			function openSettings() {
				expanded.value = true;
				activeTab.value = "settings";
				settings.bubblePos.right = Math.max(8, Math.min(Math.max(8, window.innerWidth - 360), settings.bubblePos.right));
				settings.bubblePos.bottom = Math.max(8, Math.min(Math.max(8, window.innerHeight - 120), settings.bubblePos.bottom));
			}
			__expose({ openSettings });
			return (_ctx, _cache) => {
				return (0, vue.openBlock)(), (0, vue.createElementBlock)("div", {
					class: "ph-anchor",
					style: (0, vue.normalizeStyle)(anchorStyle.value)
				}, [!expanded.value ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_1$1, [(0, vue.createElementVNode)("span", {
					class: "ph-tk-drag",
					title: "按住拖拽位置",
					onMousedown: (0, vue.withModifiers)(onDragStart, ["stop"])
				}, [..._cache[22] || (_cache[22] = [(0, vue.createStaticVNode)("<svg width=\"10\" height=\"14\" viewBox=\"0 0 10 14\" fill=\"currentColor\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"2\" height=\"2\"></rect><rect x=\"6\" y=\"2\" width=\"2\" height=\"2\"></rect><rect x=\"2\" y=\"6\" width=\"2\" height=\"2\"></rect><rect x=\"6\" y=\"6\" width=\"2\" height=\"2\"></rect><rect x=\"2\" y=\"10\" width=\"2\" height=\"2\"></rect><rect x=\"6\" y=\"10\" width=\"2\" height=\"2\"></rect></svg>", 1)])], 32), (0, vue.createElementVNode)("button", {
					class: "ph-tk-trigger",
					onClick: _cache[0] || (_cache[0] = ($event) => expanded.value = true)
				}, [(0, vue.createElementVNode)("span", _hoisted_2$1, (0, vue.toDisplayString)(__props.siteContext === "dlsite-work" ? effectiveRj.value : "PREEN"), 1), __props.siteContext === "dlsite-work" ? ((0, vue.openBlock)(), (0, vue.createElementBlock)(vue.Fragment, { key: 0 }, [(0, vue.createElementVNode)("span", { class: (0, vue.normalizeClass)(["ph-tk-pill", `is-${__props.preenResult?.status ?? "uncollected"}`]) }, (0, vue.toDisplayString)(preenShort.value), 3), (0, vue.createElementVNode)("span", { class: (0, vue.normalizeClass)(["ph-tk-pill", `is-asmr-${__props.asmrResult?.status ?? "loading"}`]) }, [_cache[23] || (_cache[23] = (0, vue.createElementVNode)("span", null, "ASMR", -1)), (0, vue.createElementVNode)("span", null, (0, vue.toDisplayString)(__props.asmrResult?.status === "found" ? "✓" : __props.asmrResult?.status === "loading" ? "…" : "—"), 1)], 2)], 64)) : ((0, vue.openBlock)(), (0, vue.createElementBlock)("span", _hoisted_3$1, "助手"))])])) : ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_4$1, [(0, vue.createElementVNode)("div", _hoisted_5$1, [
					(0, vue.createElementVNode)("button", {
						class: (0, vue.normalizeClass)({ "is-active": activeTab.value === "main" }),
						title: "主面板",
						onClick: _cache[1] || (_cache[1] = ($event) => activeTab.value = "main")
					}, " 01 ", 2),
					(0, vue.createElementVNode)("button", {
						class: (0, vue.normalizeClass)({ "is-active": activeTab.value === "lookup" }),
						title: "RJ 快查",
						onClick: _cache[2] || (_cache[2] = ($event) => activeTab.value = "lookup")
					}, " 02 ", 2),
					(0, vue.createElementVNode)("button", {
						class: (0, vue.normalizeClass)({ "is-active": activeTab.value === "settings" }),
						title: "设置",
						onClick: _cache[3] || (_cache[3] = ($event) => activeTab.value = "settings")
					}, " 03 ", 2),
					(0, vue.createElementVNode)("button", {
						class: "ph-rail-close",
						title: "收起",
						onClick: _cache[4] || (_cache[4] = ($event) => expanded.value = false)
					}, " ✕ ")
				]), (0, vue.createElementVNode)("div", _hoisted_6$1, [
					(0, vue.createElementVNode)("div", {
						class: "ph-stack-head",
						title: "按住拖拽位置",
						onMousedown: onDragStart
					}, [(0, vue.createElementVNode)("span", _hoisted_7$1, (0, vue.toDisplayString)(activeTab.value === "main" ? "控制台" : activeTab.value === "lookup" ? "RJ 快查" : "系统设置"), 1), (0, vue.createElementVNode)("span", _hoisted_8$1, (0, vue.toDisplayString)(__props.siteContext === "dlsite-work" ? effectiveRj.value : "SOUTH-PLUS"), 1)], 32),
					activeTab.value === "main" ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_9$1, [__props.siteContext === "dlsite-work" ? ((0, vue.openBlock)(), (0, vue.createElementBlock)(vue.Fragment, { key: 0 }, [
						(0, vue.createElementVNode)("div", _hoisted_10$1, [
							(0, vue.createElementVNode)("div", _hoisted_11$1, [_cache[24] || (_cache[24] = (0, vue.createElementVNode)("span", null, "Preen 库", -1)), (0, vue.createElementVNode)("strong", { class: (0, vue.normalizeClass)(`txt-${__props.preenResult?.status ?? "uncollected"}`) }, (0, vue.toDisplayString)(preenLabel.value), 3)]),
							(0, vue.createElementVNode)("div", _hoisted_12$1, [_cache[25] || (_cache[25] = (0, vue.createElementVNode)("span", null, "ASMR.one", -1)), (0, vue.createElementVNode)("strong", { class: (0, vue.normalizeClass)(__props.asmrResult?.status === "found" ? "txt-held" : "") }, (0, vue.toDisplayString)(__props.asmrResult?.status === "found" ? "● 已收录" : __props.asmrResult?.status === "loading" ? "探测中..." : "○ 未找到"), 3)]),
							__props.preenResult?.chainWorks?.length ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_13$1, " 关联已持有: " + (0, vue.toDisplayString)(__props.preenResult.chainWorks.map((w) => w.language ? `${w.rj}(${w.language})` : w.rj).join(", ")), 1)) : __props.preenResult?.rating ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_14$1, [(0, vue.createTextVNode)(" 评分: " + (0, vue.toDisplayString)(__props.preenResult.rating) + "/10 ", 1), __props.preenResult.favorite ? ((0, vue.openBlock)(), (0, vue.createElementBlock)(vue.Fragment, { key: 0 }, [(0, vue.createTextVNode)(" · ★ 已收藏 ")], 64)) : (0, vue.createCommentVNode)("", true)])) : (0, vue.createCommentVNode)("", true)
						]),
						(__props.searchTargets?.length ?? 0) > 1 ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_15$1, [_cache[26] || (_cache[26] = (0, vue.createElementVNode)("div", { class: "ph-target-head" }, [(0, vue.createElementVNode)("span", null, "目标版本")], -1)), (0, vue.createElementVNode)("div", _hoisted_16$1, [((0, vue.openBlock)(true), (0, vue.createElementBlock)(vue.Fragment, null, (0, vue.renderList)(__props.searchTargets, (target) => {
							return (0, vue.openBlock)(), (0, vue.createElementBlock)("button", {
								key: target.rj,
								class: (0, vue.normalizeClass)(["ph-target-row", { "is-selected": isTargetSelected(target.rj) }]),
								title: `${target.badge} ${target.rj}${target.translator ? ` (${target.translator})` : ""}`,
								onClick: ($event) => emit("selectTarget", target.rj)
							}, [(0, vue.createElementVNode)("span", _hoisted_18$1, [
								(0, vue.createElementVNode)("span", _hoisted_19$1, (0, vue.toDisplayString)(target.badge), 1),
								(0, vue.createElementVNode)("span", _hoisted_20$1, (0, vue.toDisplayString)(target.rj), 1),
								target.translator ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("span", _hoisted_21$1, (0, vue.toDisplayString)(target.translator), 1)) : (0, vue.createCommentVNode)("", true)
							]), (0, vue.createElementVNode)("span", _hoisted_22$1, [target.isCurrent ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("span", _hoisted_23, "本页")) : (0, vue.createCommentVNode)("", true), (0, vue.createElementVNode)("span", _hoisted_24, (0, vue.toDisplayString)(isTargetSelected(target.rj) ? "●" : "○"), 1)])], 10, _hoisted_17$1);
						}), 128))])])) : (0, vue.createCommentVNode)("", true),
						(0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn is-volt",
							onClick: _cache[5] || (_cache[5] = ($event) => emit("searchSouthPlus", effectiveRj.value))
						}, [..._cache[27] || (_cache[27] = [(0, vue.createElementVNode)("span", null, "搜索 South-Plus", -1), (0, vue.createElementVNode)("span", null, "↗", -1)])]),
						(0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn",
							onClick: _cache[6] || (_cache[6] = ($event) => emit("copyRj", effectiveRj.value))
						}, [(0, vue.createElementVNode)("span", null, "复制 " + (0, vue.toDisplayString)(effectiveRj.value), 1), _cache[28] || (_cache[28] = (0, vue.createElementVNode)("span", null, "⎘", -1))]),
						(0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn",
							onClick: _cache[7] || (_cache[7] = ($event) => emit("openAsmr", asmrOpenUrl.value))
						}, [..._cache[29] || (_cache[29] = [(0, vue.createElementVNode)("span", null, "打开 ASMR.one", -1), (0, vue.createElementVNode)("span", null, "↗", -1)])]),
						(0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn is-signal",
							disabled: !canOpenPreen.value,
							onClick: _cache[8] || (_cache[8] = ($event) => emit("openPreen", preenOpenRj.value))
						}, [..._cache[30] || (_cache[30] = [(0, vue.createElementVNode)("span", null, "在 Preen 中打开", -1), (0, vue.createElementVNode)("span", null, "↗", -1)])], 8, _hoisted_25)
					], 64)) : ((0, vue.openBlock)(), (0, vue.createElementBlock)(vue.Fragment, { key: 1 }, [(0, vue.createElementVNode)("button", {
						class: "ph-cmd-btn is-volt",
						onClick: _cache[9] || (_cache[9] = ($event) => activeTab.value = "lookup")
					}, [..._cache[31] || (_cache[31] = [(0, vue.createElementVNode)("span", null, "前往 RJ 编号快查", -1), (0, vue.createElementVNode)("span", null, "→", -1)])]), (0, vue.createElementVNode)("button", {
						class: "ph-cmd-btn is-signal",
						onClick: _cache[10] || (_cache[10] = ($event) => emit("openUrl", (0, vue.unref)(getNormalizedBaseUrl)()))
					}, [..._cache[32] || (_cache[32] = [(0, vue.createElementVNode)("span", null, "打开 Preen 首页", -1), (0, vue.createElementVNode)("span", null, "↗", -1)])])], 64))])) : activeTab.value === "lookup" ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_26, [
						(0, vue.withDirectives)((0, vue.createElementVNode)("input", {
							"onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => manualRjInput.value = $event),
							class: "ph-input",
							placeholder: "输入 RJ 号，例如 RJ01234567",
							onKeydown: (0, vue.withKeys)(runManualLookup, ["enter"])
						}, null, 544), [[vue.vModelText, manualRjInput.value]]),
						(0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn is-volt",
							disabled: manualLoading.value,
							onClick: runManualLookup
						}, [(0, vue.createElementVNode)("span", null, (0, vue.toDisplayString)(manualLoading.value ? "查询中..." : "查询 Preen + DLsite"), 1), _cache[33] || (_cache[33] = (0, vue.createElementVNode)("span", null, "→", -1))], 8, _hoisted_27),
						manualResult.value ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_28, [
							(0, vue.createElementVNode)("div", _hoisted_29, [(0, vue.createElementVNode)("span", null, (0, vue.toDisplayString)(manualResult.value.meta.rawRj), 1), (0, vue.createElementVNode)("strong", { class: (0, vue.normalizeClass)(`txt-${manualResult.value.preen.status}`) }, (0, vue.toDisplayString)(statusText(manualResult.value.preen.status)), 3)]),
							(0, vue.createElementVNode)("div", _hoisted_30, (0, vue.toDisplayString)(manualResult.value.meta.title), 1),
							(0, vue.createElementVNode)("div", _hoisted_31, (0, vue.toDisplayString)(manualResult.value.meta.circle), 1)
						])) : (0, vue.createCommentVNode)("", true),
						manualResult.value ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_32, [(0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn",
							onClick: _cache[12] || (_cache[12] = ($event) => emit("openDlsite", manualResult.value.meta.rawRj))
						}, [..._cache[34] || (_cache[34] = [(0, vue.createElementVNode)("span", null, "DLsite", -1), (0, vue.createElementVNode)("span", null, "↗", -1)])]), (0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn is-signal",
							disabled: manualResult.value.preen.status !== "held" && manualResult.value.preen.status !== "chain-held",
							onClick: _cache[13] || (_cache[13] = ($event) => emit("openPreen", manualResult.value.preen.chainHeldRj || manualResult.value.meta.rawRj))
						}, [..._cache[35] || (_cache[35] = [(0, vue.createElementVNode)("span", null, "Preen", -1), (0, vue.createElementVNode)("span", null, "↗", -1)])], 8, _hoisted_33)])) : (0, vue.createCommentVNode)("", true)
					])) : ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_34, [
						(0, vue.createElementVNode)("label", _hoisted_35, [_cache[36] || (_cache[36] = (0, vue.createElementVNode)("span", null, "Preen 服务地址", -1)), (0, vue.withDirectives)((0, vue.createElementVNode)("input", {
							"onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => (0, vue.unref)(settings).preenBaseUrl = $event),
							class: "ph-input"
						}, null, 512), [[vue.vModelText, (0, vue.unref)(settings).preenBaseUrl]])]),
						(0, vue.createElementVNode)("label", _hoisted_36, [_cache[37] || (_cache[37] = (0, vue.createElementVNode)("span", null, "Bearer Token（可选）", -1)), (0, vue.withDirectives)((0, vue.createElementVNode)("input", {
							"onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => (0, vue.unref)(settings).preenToken = $event),
							type: "password",
							class: "ph-input",
							placeholder: "本地模式可留空"
						}, null, 512), [[vue.vModelText, (0, vue.unref)(settings).preenToken]])]),
						(0, vue.createElementVNode)("label", _hoisted_37, [_cache[38] || (_cache[38] = (0, vue.createElementVNode)("span", null, "South-Plus 默认镜像", -1)), (0, vue.withDirectives)((0, vue.createElementVNode)("select", {
							"onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => (0, vue.unref)(settings).southPlusMirror = $event),
							class: "ph-input"
						}, [((0, vue.openBlock)(true), (0, vue.createElementBlock)(vue.Fragment, null, (0, vue.renderList)((0, vue.unref)(DEFAULT_SOUTH_PLUS_MIRRORS), (m) => {
							return (0, vue.openBlock)(), (0, vue.createElementBlock)("option", {
								key: m,
								value: m
							}, (0, vue.toDisplayString)(m), 9, _hoisted_38);
						}), 128))], 512), [[vue.vModelSelect, (0, vue.unref)(settings).southPlusMirror]])]),
						(0, vue.createElementVNode)("label", _hoisted_39, [_cache[39] || (_cache[39] = (0, vue.createElementVNode)("span", null, "ASMR.one 探测镜像", -1)), (0, vue.withDirectives)((0, vue.createElementVNode)("select", {
							"onUpdate:modelValue": _cache[17] || (_cache[17] = ($event) => (0, vue.unref)(settings).asmrMirror = $event),
							class: "ph-input"
						}, [((0, vue.openBlock)(true), (0, vue.createElementBlock)(vue.Fragment, null, (0, vue.renderList)((0, vue.unref)(ASMR_MIRRORS), (m) => {
							return (0, vue.openBlock)(), (0, vue.createElementBlock)("option", {
								key: m,
								value: m
							}, (0, vue.toDisplayString)(m), 9, _hoisted_40);
						}), 128))], 512), [[vue.vModelSelect, (0, vue.unref)(settings).asmrMirror]])]),
						(0, vue.createElementVNode)("label", _hoisted_41, [(0, vue.withDirectives)((0, vue.createElementVNode)("input", {
							"onUpdate:modelValue": _cache[18] || (_cache[18] = ($event) => (0, vue.unref)(settings).hoverPreviewEnabled = $event),
							type: "checkbox"
						}, null, 512), [[vue.vModelCheckbox, (0, vue.unref)(settings).hoverPreviewEnabled]]), _cache[40] || (_cache[40] = (0, vue.createElementVNode)("span", null, "South-Plus 启用 RJ 悬停预览", -1))]),
						(0, vue.createElementVNode)("label", _hoisted_42, [(0, vue.withDirectives)((0, vue.createElementVNode)("input", {
							"onUpdate:modelValue": _cache[19] || (_cache[19] = ($event) => (0, vue.unref)(settings).sfwBlur = $event),
							type: "checkbox"
						}, null, 512), [[vue.vModelCheckbox, (0, vue.unref)(settings).sfwBlur]]), _cache[41] || (_cache[41] = (0, vue.createElementVNode)("span", null, "预览卡片封面 SFW 模糊", -1))]),
						(0, vue.createElementVNode)("label", _hoisted_43, [(0, vue.withDirectives)((0, vue.createElementVNode)("input", {
							"onUpdate:modelValue": _cache[20] || (_cache[20] = ($event) => (0, vue.unref)(settings).translateTitle = $event),
							type: "checkbox"
						}, null, 512), [[vue.vModelCheckbox, (0, vue.unref)(settings).translateTitle]]), _cache[42] || (_cache[42] = (0, vue.createElementVNode)("span", null, "DLsite 翻译版标题自动替换", -1))]),
						(0, vue.createElementVNode)("label", _hoisted_44, [(0, vue.withDirectives)((0, vue.createElementVNode)("input", {
							"onUpdate:modelValue": _cache[21] || (_cache[21] = ($event) => (0, vue.unref)(settings).openInBackground = $event),
							type: "checkbox"
						}, null, 512), [[vue.vModelCheckbox, (0, vue.unref)(settings).openInBackground]]), _cache[43] || (_cache[43] = (0, vue.createElementVNode)("span", null, "后台标签页打开外部搜索", -1))]),
						(0, vue.createElementVNode)("button", {
							class: "ph-cmd-btn",
							onClick: runHealthCheck
						}, [(0, vue.createElementVNode)("span", null, "测试 Preen 连接：" + (0, vue.toDisplayString)(healthText.value), 1), _cache[44] || (_cache[44] = (0, vue.createElementVNode)("span", null, "↻", -1))])
					])),
					__props.toast ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_45, (0, vue.toDisplayString)(__props.toast), 1)) : (0, vue.createCommentVNode)("", true)
				])]))], 4);
			};
		}
	});
	var _hoisted_1 = ["title"];
	var _hoisted_2 = { class: "ph-dossier-status" };
	var _hoisted_3 = {
		key: 0,
		class: "ph-dossier-lib"
	};
	var _hoisted_4 = { class: "ph-mono ph-dossier-rj" };
	var _hoisted_5 = { class: "ph-cover-wrap" };
	var _hoisted_6 = ["src"];
	var _hoisted_7 = {
		key: 1,
		class: "ph-cover-empty"
	};
	var _hoisted_8 = { class: "ph-dossier-body" };
	var _hoisted_9 = { class: "ph-title" };
	var _hoisted_10 = {
		key: 0,
		class: "ph-meta-line",
		style: { "color": "#dc2626" }
	};
	var _hoisted_11 = { class: "ph-meta-line" };
	var _hoisted_12 = { class: "ph-mono" };
	var _hoisted_13 = {
		key: 0,
		class: "ph-meta-line"
	};
	var _hoisted_14 = {
		key: 1,
		class: "ph-tags"
	};
	var _hoisted_15 = {
		key: 2,
		class: "ph-chain-box"
	};
	var _hoisted_16 = ["onClick"];
	var _hoisted_17 = { class: "ph-chain-left" };
	var _hoisted_18 = { class: "ph-chain-role" };
	var _hoisted_19 = { class: "ph-mono" };
	var _hoisted_20 = {
		key: 0,
		class: "ph-chain-cur"
	};
	var _hoisted_21 = { class: "ph-dossier-foot" };
	var _hoisted_22 = ["disabled"];
	var PreviewCard_default = (0, vue.defineComponent)({
		__name: "PreviewCard",
		props: {
			rj: {},
			loading: { type: Boolean },
			resolved: {},
			anchorRect: {}
		},
		emits: [
			"mouseenter",
			"mouseleave",
			"copyRj",
			"openDlsite",
			"openPreen"
		],
		setup(__props, { emit: __emit }) {
			const props = __props;
			const emit = __emit;
			const cardRef = (0, vue.ref)(null);
			const pos = (0, vue.ref)({
				top: 80,
				left: 40,
				maxHeight: 600
			});
			function updatePosition() {
				const rect = props.anchorRect;
				const el = cardRef.value;
				const margin = 12;
				const gap = 8;
				const vw = window.innerWidth;
				const vh = window.innerHeight;
				const availH = Math.max(200, vh - 24);
				if (!rect) {
					pos.value = {
						top: margin,
						left: margin,
						maxHeight: availH
					};
					return;
				}
				const cardW = el?.offsetWidth || 324;
				const cardH = Math.min(el?.offsetHeight || 460, availH);
				const left = Math.max(margin, Math.min(rect.left, vw - cardW - margin));
				const belowTop = rect.bottom + gap;
				const aboveTop = rect.top - cardH - gap;
				let top;
				if (belowTop + cardH <= vh - margin) top = belowTop;
				else if (aboveTop >= margin) top = aboveTop;
				else top = vh - margin - rect.bottom - gap >= rect.top - margin - gap ? Math.max(margin, vh - margin - cardH) : margin;
				pos.value = {
					top: Math.round(top),
					left: Math.round(left),
					maxHeight: Math.round(availH)
				};
			}
			const cardStyle = (0, vue.computed)(() => ({
				top: `${pos.value.top}px`,
				left: `${pos.value.left}px`,
				maxHeight: `${pos.value.maxHeight}px`
			}));
			let resizeObserver = null;
			(0, vue.onMounted)(() => {
				(0, vue.nextTick)(updatePosition);
				if (cardRef.value && typeof ResizeObserver !== "undefined") {
					resizeObserver = new ResizeObserver(() => updatePosition());
					resizeObserver.observe(cardRef.value);
				}
				window.addEventListener("resize", updatePosition);
			});
			(0, vue.onUnmounted)(() => {
				resizeObserver?.disconnect();
				window.removeEventListener("resize", updatePosition);
			});
			(0, vue.watch)([
				() => props.anchorRect,
				() => props.loading,
				() => props.resolved
			], () => {
				(0, vue.nextTick)(updatePosition);
			});
			const preenLibraryName = (0, vue.computed)(() => {
				const s = props.resolved?.preen.status;
				if (s !== "held" && s !== "chain-held") return "";
				return props.resolved?.preen.libraryName?.trim() || "";
			});
			const preenBadgeText = (0, vue.computed)(() => {
				const s = props.resolved?.preen.status;
				const r = props.resolved?.preen.rating;
				if (s === "held") return r ? `● 已持有 ★${r}` : "● 已持有";
				if (s === "chain-held") {
					const base = r ? `◐ 同链持有 ★${r}` : "◐ 同链持有";
					const chainRj = props.resolved?.preen.chainHeldRj;
					if (!preenLibraryName.value && chainRj) return `${base} (${chainRj})`;
					return base;
				}
				if (s === "offline") return "✕ Preen 离线";
				return "○ 未收录";
			});
			const preenBadgeTitle = (0, vue.computed)(() => {
				if (props.loading) return "";
				const parts = [preenBadgeText.value];
				if (props.resolved?.preen.status === "chain-held") {
					const chainRj = props.resolved?.preen.chainHeldRj;
					if (chainRj && !preenBadgeText.value.includes(chainRj)) parts.push(`(${chainRj})`);
				}
				if (preenLibraryName.value) parts.push(preenLibraryName.value);
				return parts.join(" ");
			});
			const preenClass = (0, vue.computed)(() => `is-${props.resolved?.preen.status ?? "uncollected"}`);
			const canOpenPreen = (0, vue.computed)(() => {
				const s = props.resolved?.preen.status;
				return s === "held" || s === "chain-held";
			});
			const displayChainNodes = (0, vue.computed)(() => {
				const nodes = props.resolved?.meta.chainNodes ?? [];
				if (nodes.length > 1) return nodes;
				const works = props.resolved?.preen.chainWorks ?? [];
				if (works.length > 0) return works.map((cw) => ({
					rj: cw.rj,
					roleLabel: cw.language || "关联",
					isCurrent: false,
					held: true
				}));
				return [];
			});
			return (_ctx, _cache) => {
				return (0, vue.openBlock)(), (0, vue.createElementBlock)("div", {
					ref_key: "cardRef",
					ref: cardRef,
					class: "ph-preview",
					style: (0, vue.normalizeStyle)(cardStyle.value),
					onMouseenter: _cache[4] || (_cache[4] = ($event) => emit("mouseenter")),
					onMouseleave: _cache[5] || (_cache[5] = ($event) => emit("mouseleave"))
				}, [
					(0, vue.createElementVNode)("div", { class: (0, vue.normalizeClass)(["ph-dossier-top", preenClass.value]) }, [(0, vue.createElementVNode)("span", {
						class: "ph-dossier-left",
						title: preenBadgeTitle.value
					}, [(0, vue.createElementVNode)("span", _hoisted_2, (0, vue.toDisplayString)(__props.loading ? "查询中..." : preenBadgeText.value), 1), !__props.loading && preenLibraryName.value ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("span", _hoisted_3, (0, vue.toDisplayString)(preenLibraryName.value), 1)) : (0, vue.createCommentVNode)("", true)], 8, _hoisted_1), (0, vue.createElementVNode)("span", _hoisted_4, (0, vue.toDisplayString)(__props.rj), 1)], 2),
					(0, vue.createElementVNode)("div", _hoisted_5, [__props.resolved?.meta.coverUrl ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("img", {
						key: 0,
						src: __props.resolved.meta.coverUrl,
						class: (0, vue.normalizeClass)(["ph-cover", [{ "is-blur": (0, vue.unref)(settings).sfwBlur }]]),
						alt: "作品封面"
					}, null, 10, _hoisted_6)) : ((0, vue.openBlock)(), (0, vue.createElementBlock)("span", _hoisted_7, (0, vue.toDisplayString)(__props.loading ? "加载中..." : "暂无封面"), 1)), (0, vue.createElementVNode)("button", {
						class: "ph-blur-btn",
						onClick: _cache[0] || (_cache[0] = ($event) => (0, vue.unref)(settings).sfwBlur = !(0, vue.unref)(settings).sfwBlur)
					}, (0, vue.toDisplayString)((0, vue.unref)(settings).sfwBlur ? "显示封面" : "SFW 模糊"), 1)]),
					(0, vue.createElementVNode)("div", _hoisted_8, [
						(0, vue.createElementVNode)("div", _hoisted_9, (0, vue.toDisplayString)(__props.loading ? `正在查询 ${__props.rj}...` : __props.resolved?.meta.title || __props.rj), 1),
						!__props.loading && __props.resolved?.meta.errorDetail ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_10, (0, vue.toDisplayString)(__props.resolved.meta.errorDetail), 1)) : (0, vue.createCommentVNode)("", true),
						!__props.loading && __props.resolved ? ((0, vue.openBlock)(), (0, vue.createElementBlock)(vue.Fragment, { key: 1 }, [
							(0, vue.createElementVNode)("div", _hoisted_11, [
								(0, vue.createElementVNode)("span", null, (0, vue.toDisplayString)(__props.resolved.meta.circle), 1),
								_cache[6] || (_cache[6] = (0, vue.createElementVNode)("span", null, "·", -1)),
								(0, vue.createElementVNode)("span", _hoisted_12, (0, vue.toDisplayString)(__props.resolved.meta.releaseDate), 1)
							]),
							__props.resolved.meta.cvs.length ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_13, " 声优: " + (0, vue.toDisplayString)(__props.resolved.meta.cvs.join(" / ")), 1)) : (0, vue.createCommentVNode)("", true),
							__props.resolved.meta.tags.length ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_14, [((0, vue.openBlock)(true), (0, vue.createElementBlock)(vue.Fragment, null, (0, vue.renderList)(__props.resolved.meta.tags, (t) => {
								return (0, vue.openBlock)(), (0, vue.createElementBlock)("span", { key: t }, (0, vue.toDisplayString)(t), 1);
							}), 128))])) : (0, vue.createCommentVNode)("", true),
							displayChainNodes.value.length ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("div", _hoisted_15, [_cache[7] || (_cache[7] = (0, vue.createElementVNode)("div", { class: "ph-chain-title" }, " 版本链 ", -1)), ((0, vue.openBlock)(true), (0, vue.createElementBlock)(vue.Fragment, null, (0, vue.renderList)(displayChainNodes.value, (node) => {
								return (0, vue.openBlock)(), (0, vue.createElementBlock)("button", {
									key: node.rj,
									class: (0, vue.normalizeClass)(["ph-chain-item", {
										"is-held": node.held,
										"is-current": node.isCurrent
									}]),
									onClick: ($event) => node.held ? emit("openPreen", node.rj) : emit("openDlsite", node.rj)
								}, [(0, vue.createElementVNode)("span", _hoisted_17, [
									(0, vue.createElementVNode)("span", _hoisted_18, (0, vue.toDisplayString)(node.roleLabel), 1),
									(0, vue.createElementVNode)("span", _hoisted_19, (0, vue.toDisplayString)(node.rj), 1),
									node.isCurrent ? ((0, vue.openBlock)(), (0, vue.createElementBlock)("span", _hoisted_20, "当前")) : (0, vue.createCommentVNode)("", true)
								]), (0, vue.createElementVNode)("span", null, (0, vue.toDisplayString)(node.held ? "已持有" : "DLsite") + " ↗", 1)], 10, _hoisted_16);
							}), 128))])) : (0, vue.createCommentVNode)("", true)
						], 64)) : (0, vue.createCommentVNode)("", true)
					]),
					(0, vue.createElementVNode)("div", _hoisted_21, [
						(0, vue.createElementVNode)("button", { onClick: _cache[1] || (_cache[1] = ($event) => emit("copyRj", __props.rj)) }, " 复制 RJ "),
						(0, vue.createElementVNode)("button", { onClick: _cache[2] || (_cache[2] = ($event) => emit("openDlsite", __props.rj)) }, " DLsite ↗ "),
						(0, vue.createElementVNode)("button", {
							class: "is-signal",
							disabled: !canOpenPreen.value,
							onClick: _cache[3] || (_cache[3] = ($event) => emit("openPreen", __props.resolved?.preen.chainHeldRj || __props.rj))
						}, " Preen ↗ ", 8, _hoisted_22)
					])
				], 36);
			};
		}
	});
	var UNLOCK_STYLE_ID = "preen-helper-unlock-style";
	var TRAD_HINT_RE = /繁体中文|繁體中文|繁体|繁體/;
	function injectDlsiteUserSelectUnlock() {
		if (document.getElementById(UNLOCK_STYLE_ID)) return;
		const style = document.createElement("style");
		style.id = UNLOCK_STYLE_ID;
		style.textContent = `
    #work_name, .headline__title, .c-productTitleBoxPc, .c-productTitleBoxSp {
      user-select: text !important;
      -webkit-user-select: text !important;
    }
  `;
		(document.head || document.documentElement).appendChild(style);
	}
	function startDlsiteTitleReplacer() {
		let replacedForUrl = "";
		let observer = null;
		async function tryReplace() {
			if (!settings.translateTitle) return;
			const href = window.location.href;
			if (replacedForUrl === href) return;
			const info = resolveActiveRjFromUrl(href);
			if (!info) return;
			const el = document.querySelector("#work_name, .headline__title");
			if (!el) return;
			const text = (el.textContent ?? "").trim();
			if (!text || !TRAD_HINT_RE.test(text)) return;
			replacedForUrl = href;
			const localized = await fetchDlsiteTraditionalTitle(info.floor, info.pathRj, info.translationRj);
			if (!localized || localized === text) return;
			const currentEl = document.querySelector("#work_name, .headline__title");
			if (currentEl) {
				currentEl.textContent = localized;
				document.title = document.title.replace(text, localized);
			}
		}
		tryReplace();
		observer = new MutationObserver(() => {
			tryReplace();
		});
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true
		});
		return () => {
			observer?.disconnect();
			observer = null;
		};
	}
	function watchUrlChanges(onChange) {
		let lastHref = window.location.href;
		const check = () => {
			const next = window.location.href;
			if (next !== lastHref) {
				lastHref = next;
				onChange(next);
			}
		};
		window.addEventListener("popstate", check);
		const timer = window.setInterval(check, 800);
		return () => {
			window.removeEventListener("popstate", check);
			window.clearInterval(timer);
		};
	}
	var TOKEN_CLASS = "preen-helper-rj-token";
	var STYLE_ID = "preen-helper-rj-token-style";
	var SHADOW_HOST_ID$1 = "preen-helper-shadow-host";
	var SKIP_TAGS = new Set([
		"SCRIPT",
		"STYLE",
		"TEXTAREA",
		"INPUT",
		"SELECT",
		"OPTION",
		"CODE",
		"PRE",
		"NOSCRIPT",
		"SVG"
	]);
	function injectTokenStyle() {
		if (document.getElementById(STYLE_ID)) return;
		const style = document.createElement("style");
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
	function shouldSkipNode(node) {
		let cur = node.parentNode;
		while (cur && cur.nodeType === Node.ELEMENT_NODE) {
			const el = cur;
			if (el.id === SHADOW_HOST_ID$1) return true;
			if (el.classList.contains(TOKEN_CLASS)) return true;
			if (SKIP_TAGS.has(el.tagName)) return true;
			if (el.isContentEditable) return true;
			cur = cur.parentNode;
		}
		return false;
	}
	function wrapTextNode(textNode) {
		const text = textNode.nodeValue;
		if (!text || !/RJ\d{6}/i.test(text)) return;
		RJ_STRICT_REGEX.lastIndex = 0;
		let lastIndex = 0;
		const frag = document.createDocumentFragment();
		let matched = false;
		for (;;) {
			const match = RJ_STRICT_REGEX.exec(text);
			if (match === null) break;
			matched = true;
			const rj = match[1].toUpperCase();
			if (match.index > lastIndex) frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
			const span = document.createElement("span");
			span.className = TOKEN_CLASS;
			span.dataset.rj = rj;
			span.textContent = match[1];
			frag.appendChild(span);
			lastIndex = match.index + match[0].length;
		}
		if (!matched) return;
		if (lastIndex < text.length) frag.appendChild(document.createTextNode(text.slice(lastIndex)));
		textNode.parentNode?.replaceChild(frag, textNode);
	}
	function scanSubtree(root) {
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		const targets = [];
		for (;;) {
			const node = walker.nextNode();
			if (node === null) break;
			const t = node;
			if (t.nodeValue && /RJ\d{6}/i.test(t.nodeValue) && !shouldSkipNode(t)) targets.push(t);
		}
		for (const t of targets) wrapTextNode(t);
	}
	function extractRjFromElement(el) {
		const token = el.closest(`.${TOKEN_CLASS}`);
		if (token && token.dataset.rj) return {
			rj: token.dataset.rj,
			target: token
		};
		const link = el.closest("a");
		if (link && !link.closest(`#${SHADOW_HOST_ID$1}`)) {
			const hrefMatch = link.href.match(/\b(RJ(?:\d{8}|\d{6}))\b/i);
			if (hrefMatch) return {
				rj: hrefMatch[1].toUpperCase(),
				target: link
			};
		}
		return null;
	}
	function startSouthPlusScanner(callbacks) {
		injectTokenStyle();
		if (document.body) scanSubtree(document.body);
		let debounceTimer = null;
		const pendingRoots = new Set();
		const observer = new MutationObserver((mutations) => {
			for (const m of mutations) for (const added of m.addedNodes) {
				if (added.nodeType === Node.ELEMENT_NODE && added.id === SHADOW_HOST_ID$1) continue;
				pendingRoots.add(added);
			}
			if (debounceTimer !== null) return;
			debounceTimer = window.setTimeout(() => {
				debounceTimer = null;
				for (const root of pendingRoots) if (root.isConnected) scanSubtree(root);
				pendingRoots.clear();
			}, 250);
		});
		if (document.body) observer.observe(document.body, {
			childList: true,
			subtree: true
		});
		const onMouseOver = (e) => {
			if (!settings.hoverPreviewEnabled) return;
			const target = e.target;
			if (!target) return;
			const hit = extractRjFromElement(target);
			if (hit) callbacks.onHoverRj(hit.rj, hit.target.getBoundingClientRect());
		};
		const onMouseOut = (e) => {
			const target = e.target;
			if (!target) return;
			if (extractRjFromElement(target)) callbacks.onLeaveRj();
		};
		document.addEventListener("mouseover", onMouseOver, true);
		document.addEventListener("mouseout", onMouseOut, true);
		return () => {
			observer.disconnect();
			if (debounceTimer !== null) window.clearTimeout(debounceTimer);
			document.removeEventListener("mouseover", onMouseOver, true);
			document.removeEventListener("mouseout", onMouseOut, true);
		};
	}
	var asmrCache = new Map();
	async function probeAsmrOne(rawRj) {
		const mirror = settings.asmrMirror || "api.asmr-200.com";
		const canonicalRj = toCanonicalRj(rawRj);
		const reqCode = toRequestCode(rawRj);
		const numericId = toNumericId(rawRj);
		const fallbackUrl = `https://www.asmr.one/work/${reqCode}`;
		const cacheKey = `${mirror}|${canonicalRj}`;
		const cached = asmrCache.get(cacheKey);
		if (cached) return cached;
		try {
			const { data } = await gmGetJson(`https://${mirror}/api/search/${encodeURIComponent(reqCode)}`, { timeoutMs: 6e3 });
			const hit = data?.works?.[0];
			if (hit && hit.id) {
				const result = {
					rj: canonicalRj,
					status: "found",
					workUrl: `https://www.asmr.one/work/RJ${String(hit.id).padStart(String(hit.id).length <= 6 ? 6 : 8, "0")}`
				};
				asmrCache.set(cacheKey, result);
				return result;
			}
			if (mirror === "api.asmr.one") {
				if ((await gmGetJson(`https://api.asmr.one/api/workInfo/${numericId}`, { timeoutMs: 6e3 })).data?.id) {
					const result = {
						rj: canonicalRj,
						status: "found",
						workUrl: fallbackUrl
					};
					asmrCache.set(cacheKey, result);
					return result;
				}
			}
			const notFound = {
				rj: canonicalRj,
				status: "not-found",
				workUrl: fallbackUrl
			};
			asmrCache.set(cacheKey, notFound);
			return notFound;
		} catch {
			return {
				rj: canonicalRj,
				status: "error",
				workUrl: fallbackUrl
			};
		}
	}
	var App_default = (0, vue.defineComponent)({
		__name: "App",
		setup(__props, { expose: __expose }) {
			const siteContext = (0, vue.ref)(detectSiteContext());
			const bubbleDockRef = (0, vue.ref)(null);
			const activeRj = (0, vue.ref)("");
			const selectedRj = (0, vue.ref)("");
			const searchTargets = (0, vue.ref)([]);
			const preenResult = (0, vue.ref)(null);
			const asmrResult = (0, vue.ref)(null);
			const toast = (0, vue.ref)("");
			const hoveredRj = (0, vue.ref)("");
			const hoverRect = (0, vue.ref)(null);
			const hoverLoading = (0, vue.ref)(false);
			const hoverResolved = (0, vue.ref)(null);
			const isOverCard = (0, vue.ref)(false);
			let leaveTimer = null;
			let hoverSeq = 0;
			let pageProbeSeq = 0;
			let asmrSeq = 0;
			function showToast(msg) {
				toast.value = msg;
				window.setTimeout(() => {
					if (toast.value === msg) toast.value = "";
				}, 2e3);
			}
			function collectDomEditionRjs() {
				const nodes = document.querySelectorAll("[data-product_id], [data-component=\"work-language-link\"][data-work-no]");
				const list = [];
				for (const el of nodes) {
					const id = (el.dataset.product_id ?? el.dataset.workNo)?.trim().toUpperCase();
					if (id) list.push(id);
				}
				return list;
			}
			function collectDomTranslationRjs(pathRj) {
				if (!isValidRj(pathRj)) return [];
				const pathCanonical = toCanonicalRj(pathRj);
				const seen = new Set([pathCanonical]);
				const result = [];
				for (const anchor of document.querySelectorAll("a[href*=\"translation=\"]")) {
					const rawHref = anchor.getAttribute("href");
					if (!rawHref) continue;
					let parsed;
					try {
						parsed = new URL(rawHref, window.location.href);
					} catch {
						continue;
					}
					const linkBaseRj = parsed.pathname.match(/\/product_id\/(RJ(?:\d{8}|\d{6}))/i)?.[1]?.toUpperCase() || "";
					if (!linkBaseRj || !isValidRj(linkBaseRj) || toCanonicalRj(linkBaseRj) !== pathCanonical) continue;
					const transParam = (parsed.searchParams.get("translation") || "").trim().toUpperCase();
					if (!transParam || !isValidRj(transParam)) continue;
					const transCanonical = toCanonicalRj(transParam);
					if (seen.has(transCanonical)) continue;
					seen.add(transCanonical);
					result.push(transParam);
				}
				return result;
			}
			async function probeCurrentDlsitePage() {
				const info = resolveActiveRjFromUrl();
				if (!info) return;
				const seq = ++pageProbeSeq;
				const aSeq = ++asmrSeq;
				activeRj.value = info.activeRj;
				selectedRj.value = info.activeRj;
				searchTargets.value = buildDlsiteSearchTargets(null, info.activeRj, info.pathRj, info.translationRj, collectDomTranslationRjs(info.pathRj));
				preenResult.value = null;
				asmrResult.value = {
					rj: toCanonicalRj(info.activeRj),
					status: "loading",
					workUrl: `https://www.asmr.one/work/${toRequestCode(info.activeRj)}`
				};
				const targetRj = info.activeRj;
				const [pRes, aRes, editionGroup] = await Promise.all([
					probePreenWork(targetRj),
					probeAsmrOne(targetRj),
					fetchDlsiteEditionGroup(info.floor, info.pathRj, info.translationRj)
				]);
				if (seq !== pageProbeSeq) return;
				if (aSeq === asmrSeq) asmrResult.value = aRes;
				searchTargets.value = buildDlsiteSearchTargets(editionGroup, info.activeRj, info.pathRj, info.translationRj, collectDomTranslationRjs(info.pathRj));
				if (pRes.status === "uncollected") {
					const domRjs = collectDomEditionRjs();
					const { preen: chainPreen } = await resolveUncollectedPreview(targetRj, pRes);
					if (seq !== pageProbeSeq) return;
					const finalPreen = await probePreenRelatedEditions(chainPreen, domRjs);
					if (seq !== pageProbeSeq) return;
					preenResult.value = finalPreen;
				} else preenResult.value = pRes;
			}
			async function handleSelectTarget(rj) {
				const clean = rj.trim();
				if (!clean || !isValidRj(clean)) return;
				const canonical = toCanonicalRj(clean);
				if (selectedRj.value && isValidRj(selectedRj.value) && toCanonicalRj(selectedRj.value) === canonical) return;
				selectedRj.value = clean;
				const seq = ++asmrSeq;
				const pageSeq = pageProbeSeq;
				const reqCode = toRequestCode(canonical);
				asmrResult.value = {
					rj: canonical,
					status: "loading",
					workUrl: `https://www.asmr.one/work/${reqCode}`
				};
				const res = await probeAsmrOne(clean);
				if (seq === asmrSeq && pageSeq === pageProbeSeq) asmrResult.value = res;
			}
			async function handleHoverRj(rj, rect) {
				if (leaveTimer !== null) {
					window.clearTimeout(leaveTimer);
					leaveTimer = null;
				}
				if (hoveredRj.value === rj && hoverResolved.value) {
					hoverRect.value = rect;
					return;
				}
				hoveredRj.value = rj;
				hoverRect.value = rect;
				hoverLoading.value = true;
				hoverResolved.value = null;
				const seq = ++hoverSeq;
				try {
					const resolved = await resolveWorkPreview(rj);
					if (seq !== hoverSeq) return;
					hoverResolved.value = resolved;
				} finally {
					if (seq === hoverSeq) hoverLoading.value = false;
				}
			}
			function scheduleClosePreview() {
				if (leaveTimer !== null) window.clearTimeout(leaveTimer);
				leaveTimer = window.setTimeout(() => {
					if (!isOverCard.value) {
						hoveredRj.value = "";
						hoverResolved.value = null;
					}
				}, 220);
			}
			function handleCopyRj(rj) {
				try {
					_GM_setClipboard(rj, "text");
				} catch {
					navigator.clipboard?.writeText(rj).catch(() => {});
				}
				showToast(`已复制 ${rj}`);
			}
			function handleSearchSouthPlus(rj) {
				_GM_openInTab(`https://${(settings.southPlusMirror || "south-plus.net").trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "") || "south-plus.net"}/search.php?${new URLSearchParams({
					step: "2",
					keyword: rj,
					method: "OR",
					pwuser: "",
					sch_area: "0",
					f_fid: "all",
					sch_time: "all",
					orderway: "postdate",
					asc: "DESC"
				}).toString()}`, {
					active: !settings.openInBackground,
					insert: true,
					setParent: true
				});
				showToast(`已搜索 ${rj}`);
			}
			function handleOpenDlsite(rj) {
				_GM_openInTab(`https://www.dlsite.com/maniax/work/=/product_id/${toRequestCode(rj)}.html`, { active: true });
			}
			function handleOpenPreen(rj) {
				_GM_openInTab(buildPreenWorkWebUrl(rj), { active: true });
			}
			function handleOpenAsmr(url) {
				_GM_openInTab(url, { active: true });
			}
			function handleOpenUrl(url) {
				_GM_openInTab(url, { active: true });
			}
			const cleanups = [];
			(0, vue.onMounted)(() => {
				const ctx = detectSiteContext();
				siteContext.value = ctx;
				if (ctx === "dlsite-work") {
					injectDlsiteUserSelectUnlock();
					cleanups.push(startDlsiteTitleReplacer());
					probeCurrentDlsitePage();
					cleanups.push(watchUrlChanges(() => {
						const nextCtx = detectSiteContext();
						siteContext.value = nextCtx;
						if (nextCtx === "dlsite-work") probeCurrentDlsitePage();
					}));
				} else if (ctx === "south-plus") cleanups.push(startSouthPlusScanner({
					onHoverRj: (rj, rect) => void handleHoverRj(rj, rect),
					onLeaveRj: scheduleClosePreview
				}));
			});
			(0, vue.onUnmounted)(() => {
				for (const fn of cleanups) fn();
				if (leaveTimer !== null) window.clearTimeout(leaveTimer);
			});
			function openSettings() {
				bubbleDockRef.value?.openSettings();
			}
			__expose({ openSettings });
			return (_ctx, _cache) => {
				return siteContext.value !== "other" ? ((0, vue.openBlock)(), (0, vue.createElementBlock)(vue.Fragment, { key: 0 }, [siteContext.value === "south-plus" && hoveredRj.value ? ((0, vue.openBlock)(), (0, vue.createBlock)(PreviewCard_default, {
					key: 0,
					rj: hoveredRj.value,
					loading: hoverLoading.value,
					resolved: hoverResolved.value,
					"anchor-rect": hoverRect.value,
					onMouseenter: _cache[0] || (_cache[0] = ($event) => isOverCard.value = true),
					onMouseleave: _cache[1] || (_cache[1] = ($event) => {
						isOverCard.value = false;
						scheduleClosePreview();
					}),
					onCopyRj: handleCopyRj,
					onOpenDlsite: handleOpenDlsite,
					onOpenPreen: handleOpenPreen
				}, null, 8, [
					"rj",
					"loading",
					"resolved",
					"anchor-rect"
				])) : (0, vue.createCommentVNode)("", true), (0, vue.createVNode)(BubbleDock_default, {
					ref_key: "bubbleDockRef",
					ref: bubbleDockRef,
					"site-context": siteContext.value,
					"active-rj": activeRj.value,
					"selected-rj": selectedRj.value,
					"search-targets": searchTargets.value,
					"preen-result": preenResult.value,
					"asmr-result": asmrResult.value,
					toast: toast.value,
					onCopyRj: handleCopyRj,
					onSearchSouthPlus: handleSearchSouthPlus,
					onSelectTarget: handleSelectTarget,
					onOpenAsmr: handleOpenAsmr,
					onOpenPreen: handleOpenPreen,
					onOpenDlsite: handleOpenDlsite,
					onOpenUrl: handleOpenUrl,
					onReprobe: probeCurrentDlsitePage
				}, null, 8, [
					"site-context",
					"active-rj",
					"selected-rj",
					"search-targets",
					"preen-result",
					"asmr-result",
					"toast"
				])], 64)) : (0, vue.createCommentVNode)("", true);
			};
		}
	});
	var dock_default = "@import \"https://fontsapi.zeoseven.com/10/main/result.css\";:host{all:initial;color:#0d0d0d;font-family:\"WenQuanYi Bitmap Song 16px\",Inter,Noto Sans SC,system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.5}*,:before,:after{box-sizing:border-box;border-radius:0!important}.ph-mono{font-family:JetBrains Mono,ui-monospace,SFMono-Regular,Menlo,monospace}.ph-preview{z-index:2147483640;color:#0d0d0d;background:#f4f4f0;border:3px solid #0d0d0d;width:324px;max-width:calc(100vw - 24px);position:fixed;overflow-y:auto;box-shadow:5px 5px #0d0d0d}.ph-dossier-top{color:#fff;background:#0d0d0d;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;font-size:12px;font-weight:800;display:flex}.ph-dossier-left{align-items:center;gap:5px;min-width:0;display:inline-flex}.ph-dossier-status{white-space:nowrap;flex-shrink:0}.ph-dossier-lib{color:#f4f4f0;text-overflow:ellipsis;white-space:nowrap;background:#0d0d0d;min-width:0;padding:0 5px;font-size:11px;font-weight:800;line-height:1.45;overflow:hidden}.ph-dossier-rj{flex-shrink:0}.ph-dossier-top.is-held{color:#000;background:#01c654}.ph-dossier-top.is-chain-held{color:#000;background:#d2ff00}.ph-cover-wrap{aspect-ratio:4/3;background:#18181b;border-bottom:3px solid #0d0d0d;justify-content:center;align-items:center;width:100%;display:flex;position:relative;overflow:hidden}.ph-cover{object-fit:cover;width:100%;height:100%;display:block}.ph-cover.is-blur{filter:blur(14px);transform:scale(1.06)}.ph-cover-empty{color:#a1a1aa;font-size:11px;font-weight:700}.ph-blur-btn{color:#fff;cursor:pointer;background:#0d0d0d;border:2px solid #fff;padding:2px 6px;font-size:10px;font-weight:800;position:absolute;bottom:8px;right:8px}.ph-dossier-body{flex-direction:column;gap:6px;padding:10px 12px;display:flex}.ph-title{word-break:break-word;font-size:14px;font-weight:800;line-height:1.45}.ph-meta-line{color:#3f3f46;flex-wrap:wrap;gap:6px;font-size:12px;display:flex}.ph-tags{flex-wrap:wrap;gap:4px;margin-top:4px;display:flex}.ph-tags span{color:#f4f4f0;background:#0d0d0d;padding:2px 6px;font-size:11px;font-weight:700}.ph-chain-box{background:#fff;border:2px solid #0d0d0d;flex-direction:column;gap:4px;margin-top:6px;padding:6px;display:flex}.ph-chain-title{color:#0d0d0d;font-size:11px;font-weight:900}.ph-chain-item{color:#0d0d0d;cursor:pointer;background:#f4f4f0;border:1.5px solid #0d0d0d;justify-content:space-between;align-items:center;padding:3px 6px;font-size:11px;font-weight:800;display:flex}.ph-chain-item.is-held{background:#01c654}.ph-chain-item.is-current{box-shadow:inset 3px 0 #0d0d0d}.ph-chain-item:hover{background:#d2ff00}.ph-chain-left{align-items:center;gap:5px;display:flex}.ph-chain-role{color:#fff;background:#0d0d0d;padding:0 4px;font-size:10px}.ph-chain-cur{color:#0d0d0d;background:#d2ff00;border:1px solid #0d0d0d;padding:0 3px;font-size:10px}.ph-dossier-foot{border-top:3px solid #0d0d0d;grid-template-columns:repeat(3,1fr);display:grid}.ph-dossier-foot button{color:#0d0d0d;cursor:pointer;background:#f4f4f0;border:none;border-right:3px solid #0d0d0d;padding:9px 4px;font-size:12px;font-weight:800}.ph-dossier-foot button:last-child{border-right:none}.ph-dossier-foot button:hover:not(:disabled){background:#d2ff00}.ph-dossier-foot button.is-signal{background:#01c654}.ph-dossier-foot button:disabled{opacity:.4;cursor:not-allowed}.ph-anchor{z-index:2147483645;-webkit-user-select:none;user-select:none;position:fixed}.ph-ticker{color:#fff;cursor:pointer;background:#0d0d0d;border:3px solid #0d0d0d;align-items:stretch;min-height:32px;padding:0;display:flex;box-shadow:4px 4px #01c654}.ph-tk-drag{color:#a1a1aa;cursor:grab;background:#27272a;border-right:2px solid #0d0d0d;justify-content:center;align-items:center;width:24px;padding:0;display:inline-flex}.ph-tk-drag:hover{color:#d2ff00}.ph-tk-drag:active{cursor:grabbing}.ph-tk-trigger{color:inherit;cursor:pointer;font:inherit;background:0 0;border:none;align-items:stretch;margin:0;padding:0;display:flex}.ph-tk-id{white-space:nowrap;justify-content:center;align-items:center;padding:0 10px;font-family:JetBrains Mono,ui-monospace,monospace;font-size:12px;font-weight:800;line-height:1;display:inline-flex}.ph-tk-pill{white-space:nowrap;color:#f4f4f0;background:#27272a;border-left:2px solid #0d0d0d;justify-content:center;align-items:center;gap:4px;padding:0 9px;font-size:12px;font-weight:900;line-height:1;display:inline-flex}.ph-tk-pill.is-held,.ph-tk-pill.is-asmr-found{color:#000;background:#01c654}.ph-tk-pill.is-chain-held{color:#000;background:#d2ff00}.ph-tk-pill.is-offline{color:#fff;background:#ff3b00}.ph-dock{background:#f4f4f0;border:3px solid #0d0d0d;grid-template-columns:44px 312px;display:grid;box-shadow:6px 6px #0d0d0d}.ph-rail{background:#0d0d0d;border-right:3px solid #0d0d0d;flex-direction:column;display:flex}.ph-rail button{color:#a1a1aa;cursor:pointer;background:#0d0d0d;border:none;border-bottom:1px solid #27272a;padding:12px 0;font-family:JetBrains Mono,ui-monospace,monospace;font-size:11px;font-weight:800}.ph-rail button.is-active{color:#000;background:#d2ff00}.ph-rail-close{border-top:1px solid #27272a;margin-top:auto;color:#fff!important}.ph-stack{flex-direction:column;display:flex}.ph-stack-head{color:#fff;cursor:grab;background:#0d0d0d;justify-content:space-between;align-items:center;padding:8px 10px;font-size:11px;font-weight:800;display:flex}.ph-stack-head:active{cursor:grabbing}.ph-sh-mode{color:#d2ff00}.ph-commands{flex-direction:column;gap:8px;padding:10px;display:flex}.ph-telemetry-box{background:#fff;border:2px solid #0d0d0d;flex-direction:column;gap:4px;padding:8px;display:flex}.ph-tel-row{justify-content:space-between;align-items:center;font-size:13px;font-weight:800;display:flex}.txt-held{color:#019f44}.txt-chain-held{color:#a16207}.txt-offline{color:#dc2626}.ph-tel-sub{color:#52525b;word-break:break-word;font-size:12px}.ph-cmd-btn{color:#0d0d0d;cursor:pointer;text-align:left;background:#fff;border:2px solid #0d0d0d;justify-content:space-between;align-items:center;padding:8px 10px;font-size:13px;font-weight:900;display:flex;box-shadow:3px 3px #0d0d0d}.ph-cmd-btn:active:not(:disabled){transform:translate(2px,2px);box-shadow:1px 1px #0d0d0d}.ph-cmd-btn.is-volt{background:#d2ff00}.ph-cmd-btn.is-signal{background:#01c654}.ph-cmd-btn:disabled{opacity:.4;cursor:not-allowed}.ph-target-box{background:#fff;border:2px solid #0d0d0d;flex-direction:column;gap:5px;padding:6px 8px;display:flex}.ph-target-head{color:#52525b;font-size:11px;font-weight:900;line-height:1.2}.ph-target-list{flex-direction:column;gap:4px;max-height:176px;display:flex;overflow-y:auto}.ph-target-row{color:#0d0d0d;font:inherit;text-align:left;cursor:pointer;background:#f4f4f0;border:1.5px solid #0d0d0d;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;font-size:12px;font-weight:800;display:flex}.ph-target-row:hover{background:#e4e4e7}.ph-target-row.is-selected{background:#d2ff00;box-shadow:inset 3px 0 #0d0d0d}.ph-target-row.is-selected:hover{background:#d2ff00}.ph-target-row:active{color:#fff;background:#0d0d0d}.ph-target-row-left{flex:1;align-items:center;gap:5px;min-width:0;display:flex}.ph-target-badge{color:#fff;white-space:nowrap;background:#0d0d0d;flex-shrink:0;padding:0 4px;font-size:10px;font-weight:800}.ph-target-rj{white-space:nowrap;flex-shrink:0;font-size:11px;font-weight:800}.ph-target-translator{color:#3f3f46;text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:11px;overflow:hidden}.ph-target-row:active .ph-target-translator{color:#e4e4e7}.ph-target-row-right{flex-shrink:0;align-items:center;gap:4px;display:inline-flex}.ph-target-page{color:#0d0d0d;white-space:nowrap;background:#fff;border:1px solid #0d0d0d;padding:0 3px;font-size:10px;font-weight:800}.ph-target-dot{font-size:11px;line-height:1}.ph-field{flex-direction:column;gap:3px;font-size:12px;font-weight:800;display:flex}.ph-input{color:#0d0d0d;background:#fff;border:2px solid #0d0d0d;width:100%;padding:6px 8px;font-family:JetBrains Mono,ui-monospace,monospace;font-size:13px}.ph-check{cursor:pointer;align-items:center;gap:6px;font-size:13px;font-weight:700;display:flex}.ph-toast{color:#d2ff00;background:#0d0d0d;border-top:2px solid #27272a;padding:5px 8px;font-size:10px;font-weight:800}";
	var SHADOW_HOST_ID = "preen-helper-shadow-host";
	var FONT_LINK_ID = "preen-helper-wqy-font";
	var FONT_CSS_URL = "https://fontsapi.zeoseven.com/10/main/result.css";
	var appInstance = null;
	var menuRegistered = false;
	function ensureFontLoaded() {
		if (document.getElementById(FONT_LINK_ID)) return;
		const link = document.createElement("link");
		link.id = FONT_LINK_ID;
		link.rel = "stylesheet";
		link.href = FONT_CSS_URL;
		(document.head || document.documentElement).appendChild(link);
	}
	function mountShadowApp() {
		if (detectSiteContext() === "other") return;
		if (document.getElementById(SHADOW_HOST_ID)) return;
		ensureFontLoaded();
		const host = document.createElement("div");
		host.id = SHADOW_HOST_ID;
		const shadow = host.attachShadow({ mode: "open" });
		const style = document.createElement("style");
		style.textContent = dock_default;
		shadow.appendChild(style);
		const root = document.createElement("div");
		shadow.appendChild(root);
		(document.body || document.documentElement).appendChild(host);
		appInstance = (0, vue.createApp)(App_default).mount(root);
	}
	function registerMenuCommand() {
		if (menuRegistered || detectSiteContext() === "other") return;
		if (typeof _GM_registerMenuCommand !== "function") {
			console.warn("[preen-helper] GM_registerMenuCommand unavailable; menu command was not registered.");
			return;
		}
		menuRegistered = true;
		_GM_registerMenuCommand("打开设置", () => {
			if (!document.getElementById(SHADOW_HOST_ID)) {
				appInstance = null;
				mountShadowApp();
			}
			appInstance?.openSettings?.();
		});
	}
	registerMenuCommand();
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountShadowApp, { once: true });
	else mountShadowApp();
})(Vue);

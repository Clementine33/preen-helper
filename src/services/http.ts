import { GM_xmlhttpRequest } from '$';

export interface HttpResponse {
  status: number
  responseText: string
  responseHeaders: string
  finalUrl: string
}

export class HttpError extends Error {
  readonly status: number;
  readonly isCloudflare: boolean;

  constructor(message: string, status: number, isCloudflare = false) {
    super(message);
    this.status = status;
    this.isCloudflare = isCloudflare;
  }
}

const MAX_CONCURRENCY = 3;
const DEFAULT_COOLDOWN_MS = 60_000;

let activeCount = 0;
const waitingQueue: Array<() => void> = [];
const hostCooldownUntil = new Map<string, number>();

function pumpQueue(): void {
  while (activeCount < MAX_CONCURRENCY && waitingQueue.length > 0) {
    const next = waitingQueue.shift();
    if (next) {
      activeCount++;
      next();
    }
  }
}

function acquireSlot(): Promise<void> {
  if (activeCount < MAX_CONCURRENCY) {
    activeCount++;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waitingQueue.push(resolve);
  });
}

function releaseSlot(): void {
  activeCount = Math.max(0, activeCount - 1);
  pumpQueue();
}

function getHost(url: string): string {
  try {
    return new URL(url).host.toLowerCase();
  }
  catch {
    return '';
  }
}

function isCloudflareChallenge(resp: HttpResponse): boolean {
  if (resp.status !== 403 && resp.status !== 429 && resp.status !== 503) {
    return false;
  }
  const headers = resp.responseHeaders.toLowerCase();
  if (headers.includes('cf-mitigated: challenge'))
    return true;
  if (
    (headers.includes('server: cloudflare') || headers.includes('cf-ray:'))
    && (resp.responseText.includes('cf-chl')
      || resp.responseText.includes('Just a moment'))
  ) {
    return true;
  }
  return false;
}

export function isHostInCooldown(url: string): boolean {
  const host = getHost(url);
  const until = hostCooldownUntil.get(host) ?? 0;
  return Date.now() < until;
}

export function clearHostCooldown(url: string): void {
  hostCooldownUntil.delete(getHost(url));
}

export interface RequestOptions {
  method?: 'GET' | 'POST'
  headers?: Record<string, string>
  timeoutMs?: number
  skipQueue?: boolean
}

export async function gmRequest(
  url: string,
  options: RequestOptions = {},
): Promise<HttpResponse> {
  const host = getHost(url);
  const until = hostCooldownUntil.get(host) ?? 0;
  if (Date.now() < until) {
    throw new HttpError(`Host ${host} in cooldown`, 429, true);
  }

  if (!options.skipQueue) {
    await acquireSlot();
  }

  try {
    const resp = await new Promise<HttpResponse>((resolve, reject) => {
      GM_xmlhttpRequest({
        method: options.method ?? 'GET',
        url,
        headers: options.headers,
        timeout: options.timeoutMs ?? 10_000,
        onload: (r) => {
          resolve({
            status: r.status,
            responseText: r.responseText ?? '',
            responseHeaders: r.responseHeaders ?? '',
            finalUrl: r.finalUrl ?? url,
          });
        },
        onerror: (r: unknown) => {
          const errObj = r as { status?: number, statusText?: string, error?: string } | undefined;
          const detail = errObj?.error || errObj?.statusText || (errObj?.status
            ? `status ${errObj.status}`
            : 'network/blocked');
          console.warn(`[preen-helper] GM_xmlhttpRequest onerror for ${url}:`, r);
          reject(new HttpError(`请求失败 (${detail})`, errObj?.status ?? 0));
        },
        ontimeout: () => {
          console.warn(`[preen-helper] GM_xmlhttpRequest timeout for ${url}`);
          reject(new HttpError(`请求超时`, 0));
        },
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
  }
  finally {
    if (!options.skipQueue) {
      releaseSlot();
    }
  }
}

export async function gmGetJson<T>(
  url: string,
  options: RequestOptions = {},
): Promise<{ status: number, data: T | null }> {
  const resp = await gmRequest(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.headers ?? {}),
    },
  });

  if (resp.status === 404 || resp.status === 405) {
    return { status: resp.status, data: null };
  }

  if (resp.status < 200 || resp.status >= 300) {
    throw new HttpError(`HTTP ${resp.status} from ${url}`, resp.status);
  }

  try {
    return {
      status: resp.status,
      data: JSON.parse(resp.responseText) as T,
    };
  }
  catch {
    throw new HttpError(`Invalid JSON from ${url}`, resp.status);
  }
}

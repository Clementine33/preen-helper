import { GM_getValue, GM_setValue } from '$';

interface CacheEntry<T> {
  value: T
  expiresAt: number
}

/**
 * Lightweight LRU + TTL cache persisted via GM_getValue / GM_setValue.
 */
export class PersistentLruCache<T> {
  private readonly storageKey: string;
  private readonly maxEntries: number;
  private entries: Map<string, CacheEntry<T>> | null = null;

  constructor(storageKey: string, maxEntries = 200) {
    this.storageKey = storageKey;
    this.maxEntries = maxEntries;
  }

  private ensureLoaded(): Map<string, CacheEntry<T>> {
    if (this.entries)
      return this.entries;
    const map = new Map<string, CacheEntry<T>>();
    try {
      const raw = GM_getValue<string>(this.storageKey, '');
      if (raw) {
        const list = JSON.parse(raw) as Array<[string, CacheEntry<T>]>;
        const now = Date.now();
        for (const [k, entry] of list) {
          if (entry && entry.expiresAt > now) {
            map.set(k, entry);
          }
        }
      }
    }
    catch {
      // Ignore corrupt cache
    }
    this.entries = map;
    return map;
  }

  private persist(): void {
    if (!this.entries)
      return;
    try {
      GM_setValue(this.storageKey, JSON.stringify(Array.from(this.entries.entries())));
    }
    catch {
      // Ignore storage errors
    }
  }

  get(key: string): T | undefined {
    const map = this.ensureLoaded();
    const entry = map.get(key);
    if (!entry)
      return undefined;
    if (entry.expiresAt <= Date.now()) {
      map.delete(key);
      this.persist();
      return undefined;
    }
    // Refresh LRU order
    map.delete(key);
    map.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T, ttlMs: number): void {
    const map = this.ensureLoaded();
    if (map.has(key)) {
      map.delete(key);
    }
    while (map.size >= this.maxEntries) {
      const oldestKey = map.keys().next().value;
      if (oldestKey === undefined)
        break;
      map.delete(oldestKey);
    }
    map.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
    this.persist();
  }
}

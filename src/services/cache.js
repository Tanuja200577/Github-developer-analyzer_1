// Two-tier cache (memory, then localStorage) with a TTL, plus in-flight
// request de-duplication. This is what lets repeated searches — and React's
// StrictMode double-invoking effects in dev — reuse one real network call
// instead of firing several.

const STORAGE_PREFIX = "ghdev:cache:";

const memoryCache = new Map(); // key -> { data, expiry }
const inFlight = new Map(); // key -> Promise (shared by concurrent callers)

function readLocalStorage(key) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.expiry || Date.now() > parsed.expiry) {
      localStorage.removeItem(STORAGE_PREFIX + key);
      return null;
    }
    return parsed;
  } catch (e) {
    // Storage unavailable (private browsing, quota, etc.) — fall back to memory-only.
    return null;
  }
}

function writeLocalStorage(key, data, expiry) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify({ data, expiry }));
  } catch (e) {
    // Ignore write failures (quota exceeded, disabled storage) — memory cache still works.
  }
}

/**
 * Returns cached data for `key` if fresh, otherwise calls `fetcher()` once —
 * even if `cachedFetch` is called multiple times concurrently for the same
 * key — and caches the result. Failed requests are never cached, so a rate
 * limit or a typo'd username doesn't get "stuck" for the TTL window.
 */
export async function cachedFetch(key, fetcher, { ttl = 5 * 60 * 1000, persist = true } = {}) {
  const mem = memoryCache.get(key);
  if (mem && Date.now() < mem.expiry) return mem.data;

  if (persist) {
    const stored = readLocalStorage(key);
    if (stored) {
      memoryCache.set(key, { data: stored.data, expiry: stored.expiry });
      return stored.data;
    }
  }

  if (inFlight.has(key)) return inFlight.get(key);

  const promise = fetcher()
    .then((data) => {
      const expiry = Date.now() + ttl;
      memoryCache.set(key, { data, expiry });
      if (persist) writeLocalStorage(key, data, expiry);
      inFlight.delete(key);
      return data;
    })
    .catch((err) => {
      inFlight.delete(key);
      throw err;
    });

  inFlight.set(key, promise);
  return promise;
}

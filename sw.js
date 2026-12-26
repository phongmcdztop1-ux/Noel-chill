/* Noël — service worker: offline shell + guarded runtime caching.
 *
 * Scope: the folder that hosts this file (GitHub Pages: /Noel-chill/), so every
 * URL below is relative to the worker and keeps the site portable.
 *
 * Rules:
 *  - Navigations: network first; refresh the cached shell on success (HTML
 *    only), fall back to the cached shell on network errors or 5xx, or a tiny
 *    offline notice when no shell was ever stored.
 *  - Fingerprinted build files (Trunk hashes), fonts and images:
 *    stale-while-revalidate, because their names change when content changes.
 *    Only the short opening is cached as a complete file. Room tracks and
 *    Range requests stay with the browser/runtime cache.
 *  - Unhashed same-origin scripts/styles/manifest: network first, fall back to
 *    cache on network errors, 5xx or an HTML page served instead of an asset.
 *  - Never intercepted: non-GET, cross-origin, Range requests (audio seeking),
 *    no-store requests, and this worker script itself.
 *  - Only complete, basic, 200 responses without Content-Range, without
 *    `Cache-Control: no-store` and under the entry size cap are stored.
 */
const VERSION = 'noel-shell-v3-2026-12-26-room-backdrop';
const CACHE_PREFIX = 'noel-shell-';
const NAV_KEY = './';
// Stable files needed to render the card offline. Build output (hashed JS/CSS/WASM)
// is discovered from the shell HTML at install time.
const CORE_ASSETS = [
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png',
  './assets/share-preview.png',
  './assets/fonts/fonts.css',
  './assets/fonts/font-0.ttf',
  './assets/fonts/font-1.ttf',
  './assets/fonts/font-2.ttf',
  './assets/fonts/font-3.ttf',
  './assets/fonts/font-4.ttf',
  './assets/fonts/DancingScript-Variable.ttf',
  './assets/fonts/PlayfairDisplay-Variable.ttf',
  './assets/character.png',
  './assets/character-original.png',
  './assets/album.jpg',
  './assets/warm-brick-wall.svg',
  './assets/fireplace.svg',
  './assets/santa-window.svg',
  './assets/reading-corner.svg',
  './assets/christmas-tree.svg',
  './assets/holly.svg',
  './assets/room-garland.svg',
  './assets/room-rug.svg',
  './assets/room-shelf.svg',
  './assets/room-door.svg',
  './assets/outdoor-landscape.svg',
  // Unhashed ES modules imported by winter.js / outdoor.js / room-decor.js.
  './assets/winter-audio.js',
  './assets/aurora.js',
  './assets/outdoor-fx.js',
  './assets/outdoor.js',
  './assets/rust-bridge.js',
  './assets/export-bridge.js',
  './assets/tree-bridge.js',
  './src/tree_scene.js',
  './assets/snowman.js',
  './assets/snowman-engine.js',
  './assets/snowman-webgl.js',
  './assets/snowman-geometry.js',
  './assets/snowman-parts-body.js',
  './assets/snowman-parts-outfit.js',
  './assets/snowman-fallback.js',
  './assets/snowman-unlocks.js',
  './assets/snowman-card.js',
  './assets/snowball.js',
  './assets/khe-uoc.js',
  './assets/khe-uoc-data.js',
  './assets/khe-uoc-track.js',
  './assets/audio/khe-uoc.mp3',
  './assets/audio/khe-uoc.lrc',
  './assets/tree-card.js',
  './assets/room-decor.js',
  './assets/room-decor-state.js',
  './assets/room-originals.js',
  './assets/room-placement.js',
  './assets/room-export.js',
  './assets/room-models.js',
  './assets/models-furniture.js',
  './assets/models-lighting.js',
  './assets/models-textiles.js',
  './assets/models-decor.js',
  './assets/models-festive.js',
];
const MAX_ENTRIES = 90;
const MAX_ENTRY_BYTES = 6 * 1024 * 1024;
const SW_PATH = new URL('./sw.js', self.location.href).pathname;
const NAV_URL = new URL(NAV_KEY, self.location.href).href;
// Never evict the shell or these core offline files while trimming runtime entries;
// trimCache() also protects the build files referenced by the cached shell HTML.
const PROTECTED = new Set(CORE_ASSETS.map(path => new URL(path, self.location.href).href));
// Trunk names build files like "noel-933f151664648a52.js" or "noel-..._bg.wasm";
// snippets live in a hashed folder. Everything else is treated as mutable.
const SWR_HASHED = /[.-][0-9a-f]{10,}(?:_bg)?\.(?:js|css|wasm)$|\/snippets\/[^/]*[0-9a-f]{10,}\//i;
const SWR_MEDIA = /\.(?:ttf|otf|woff2?|png|jpe?g|webp|avif|gif|svg|ico)$/i;
const MEDIA_AUDIO = /\.(?:mp3|m4a|ogg|wav|flac|aac)$/i;
const FRESH_FIRST = /\.(?:js|mjs|css|json|webmanifest|lrc)$/i;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const existing = await caches.has(VERSION);
    try {
      await precache(await caches.open(VERSION));
    } catch (error) {
      // A failed install leaves the prior worker in control. Never delete a
      // cache that was already in use when this worker started installing.
      if (!existing) await caches.delete(VERSION).catch(() => false);
      throw error;
    }
    await self.skipWaiting();
  })());
});

async function precache(cache) {
  const pending = new Map();
  const remember = url => {
    const key = new URL(url, self.location.href).href;
    // A modulepreload and an import can request the same file concurrently.
    if (!pending.has(key)) pending.set(key, (async () => {
      try {
        const response = await fetch(new Request(key, { cache: 'reload' }));
        if (!isCacheable(response) || isHtml(response) !== (key === NAV_URL)) return null;
        await cache.put(key, response.clone());
        return response;
      } catch { return null; }
    })());
    return pending.get(key);
  };
  const shell = await remember(NAV_KEY);
  if (!shell) throw Error('Missing Noël shell');
  const files = new Set([...extractShellAssets(await shell.text()), ...PROTECTED]);
  // A single missing static import prevents its entire module from loading.
  // Art, icons and fonts can fall back independently. Finish all writes before
  // discarding a failed cache, including imports discovered in Trunk's entry.
  const results = await Promise.allSettled([...files].map(async url => {
    const file = await remember(url);
    if (!file && /\.(?:js|css|wasm|mp3|lrc)$/i.test(url)) throw Error('Missing offline file: ' + url);
    if (!file || !SWR_HASHED.test(url) || !url.endsWith('.js')) return;
    for (const dependency of moduleFiles(await file.text(), url)) {
      if (!await remember(dependency)) throw Error('Missing module: ' + dependency);
    }
  }));
  const failure = results.find(result => result.status === 'rejected');
  if (failure) throw failure.reason;
}

function moduleFiles(source, entry) {
  const modules = new Set();
  for (const match of source.matchAll(/\bfrom\s*['"](\.\/snippets\/[^'"\s]+\.js)['"]/g)) {
    const url = new URL(match[1], entry);
    if (url.href.startsWith(new URL('./snippets/', self.location.href).href)) modules.add(url.href);
  }
  return modules;
}

// Same-origin .js/.css/.wasm URLs referenced by the built index.html.
function extractShellAssets(html) {
  const scopePath = new URL('./', self.location.href).pathname;
  const found = new Set();
  const add = raw => {
    if (!raw) return;
    try {
      const url = new URL(raw, self.location.href);
      if (url.origin !== self.location.origin) return;
      if (!url.pathname.startsWith(scopePath) || url.pathname === SW_PATH) return;
      if (!/\.(?:js|css|wasm)$/i.test(url.pathname)) return;
      url.hash = '';
      url.search = '';
      found.add(url.href);
    } catch { /* ignore malformed URLs */ }
  };
  for (const tag of html.match(/<(?:link|script)\b[^>]*>/gi) || []) {
    for (const match of tag.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) add(match[1]);
  }
  // Every quoted .js/.css/.wasm string in the built HTML: covers <link>/<script src>,
  // Trunk's inline `import … from './noel-<hash>.js'` bootstrap and `module_or_path`.
  // Anything outside this folder or off-origin is rejected by add().
  for (const match of html.matchAll(/["']([^"'\s<>]+\.(?:js|css|wasm)(?:\?[^"'\s<>]*)?)["']/gi)) {
    add(match[1]);
  }
  return [...found];
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== VERSION)
        .map(key => caches.delete(key).catch(() => false)));
    } catch { /* cache storage unavailable: nothing to clean */ }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const data = event.data;
  if (data && data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (request.headers.has('range')) return;
  if (request.cache === 'no-store') return;
  let url;
  try { url = new URL(request.url); } catch { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname === SW_PATH) return;
  // Large media streams stay out of the service worker cache on purpose.
  if (MEDIA_AUDIO.test(url.pathname)) {
    if (PROTECTED.has(url.href)) handleStaleWhileRevalidate(event, request);
    return;
  }

  if (request.mode === 'navigate' || request.destination === 'document') {
    handleNavigation(event, request);
    return;
  }
  if (SWR_HASHED.test(url.pathname) || SWR_MEDIA.test(url.pathname)) {
    handleStaleWhileRevalidate(event, request);
    return;
  }
  if (FRESH_FIRST.test(url.pathname)) {
    handleNetworkFirst(event, request);
  }
});

function isCacheable(response) {
  if (!response || response.status !== 200 || !response.ok) return false;
  if (response.type !== 'basic' && response.type !== 'default') return false;
  if (response.headers.has('content-range')) return false;
  if (/\bno-store\b/i.test(response.headers.get('cache-control') || '')) return false;
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_ENTRY_BYTES) return false;
  return true;
}

function isHtml(response) {
  return /\btext\/html\b/i.test(response.headers.get('content-type') || '');
}

// Everything the offline shell needs: the navigation key, the stable core list
// and every build file referenced by the cached shell HTML.
async function shellKeys(cache) {
  const keep = new Set(PROTECTED);
  keep.add(NAV_URL);
  try {
    const shell = await cache.match(NAV_URL);
    if (shell) {
      for (const url of extractShellAssets(await shell.text())) {
        keep.add(url);
        if (SWR_HASHED.test(url) && url.endsWith('.js')) {
          const file = await cache.match(url);
          if (file) for (const dependency of moduleFiles(await file.text(), url)) keep.add(dependency);
        }
      }
    }
  } catch { /* no readable shell: fall back to the core list */ }
  return keep;
}

async function trimCache(cache) {
  let keys;
  try { keys = await cache.keys(); } catch { return; }
  const excess = keys.length - MAX_ENTRIES;
  if (excess <= 0) return;
  const keep = await shellKeys(cache);
  // Oldest first, but never evict the shell, core assets or precached build files.
  const removable = keys.filter(key => !keep.has(key.url));
  for (let i = 0; i < excess && i < removable.length; i++) {
    try { await cache.delete(removable[i]); } catch { break; }
  }
}

// Stores a response clone; callers pass a clone so their own copy stays readable.
async function store(cache, key, copy) {
  try {
    await cache.put(key, copy);
    await trimCache(cache);
  } catch { /* quota exceeded or partial body: skip caching, keep the response */ }
}

async function cachedShell(cache) {
  if (!cache) return undefined;
  const indexKey = new URL('./index.html', self.location.href).href;
  return (await cache.match(NAV_URL).catch(() => undefined))
    || (await cache.match(indexKey).catch(() => undefined));
}

function handleNavigation(event, request) {
  const work = (async () => {
    let cache;
    try { cache = await caches.open(VERSION); } catch { cache = null; }
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        // Only a real HTML navigation may refresh the shell cache.
        if (cache && isHtml(response) && isCacheable(response)) {
          await store(cache, NAV_URL, response.clone());
        }
        return response;
      }
      // Server-side failure: prefer the known-good shell if one is stored.
      if (response && response.status >= 500) {
        const cached = await cachedShell(cache);
        if (cached) return cached;
      }
      return response;
    } catch (error) {
      const cached = await cachedShell(cache);
      if (cached) return cached;
      return offlineFallback();
    }
  })();
  event.waitUntil(work.then(() => undefined, () => undefined));
  event.respondWith(work);
}

function handleStaleWhileRevalidate(event, request) {
  const cachePromise = caches.open(VERSION).catch(() => null);
  const network = fetch(request).then(async response => {
    if (isCacheable(response) && !isHtml(response)) {
      const cache = await cachePromise;
      if (cache) await store(cache, request, response.clone());
    }
    return response;
  });
  // Keep the worker alive while revalidating, whether or not a cache entry was served.
  event.waitUntil(network.then(() => undefined, () => undefined));
  event.respondWith((async () => {
    const cache = await cachePromise;
    const cached = cache ? await cache.match(request).catch(() => undefined) : undefined;
    if (cached) return cached;
    try {
      return await network;
    } catch {
      return Response.error();
    }
  })());
}

function handleNetworkFirst(event, request) {
  const work = (async () => {
    let cache;
    try { cache = await caches.open(VERSION); } catch { cache = null; }
    try {
      const response = await fetch(request);
      // A transient deployment error must not break a cached module graph.
      // Preserve actual client errors (including 404), even on HTML error pages.
      if (cache && (response.status >= 500 || (response.ok && isHtml(response)))) {
        const cached = await cache.match(request).catch(() => undefined);
        if (cached) return cached;
      } else if (cache && isCacheable(response)) {
        await store(cache, request, response.clone());
      }
      return response;
    } catch (error) {
      if (cache) {
        const cached = await cache.match(request).catch(() => undefined);
        if (cached) return cached;
      }
      throw error;
    }
  })();
  event.waitUntil(work.then(() => undefined, () => undefined));
  event.respondWith(work);
}

function offlineFallback() {
  const html = '<!doctype html><html lang="vi"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta name="theme-color" content="#102b2c"><title>Noël · Cần mạng một lần</title>'
    + '<style>html,body{margin:0;min-height:100%;background:#102b2c;color:#f8f0df;'
    + 'font:16px/1.8 system-ui,sans-serif}main{min-height:100vh;display:grid;place-content:center;'
    + 'justify-items:center;text-align:center;padding:28px;box-sizing:border-box}'
    + '.mark{font:48px Georgia,serif;color:#e3bd7c}p{max-width:420px;margin:10px auto 18px;color:#d6ddcc}'
    + 'button{min-height:44px;padding:10px 22px;border:1px solid #e3bd7c;border-radius:24px;'
    + 'background:#204e40;color:#f8f0df;font:inherit;cursor:pointer}</style></head><body><main>'
    + '<div class="mark" aria-hidden="true">noël.</div>'
    + '<h1>Chưa có bản lưu để mở ngoại tuyến</h1>'
    + '<p>Hãy kết nối mạng một lần để tải món quà. Sau đó trang vẫn mở được khi mất kết nối.</p>'
    + '<button type="button" onclick="location.reload()">Thử lại</button>'
    + '</main></body></html>';
  return new Response(html, {
    status: 503,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

// Vidiya Setu service worker — minimal but useful.
// Strategy:
//   - Static assets (/_next/static/...) → cache-first, long-lived.
//   - Page navigations → network-first with a 5s timeout, fall back
//     to the offline shell so the user still sees something familiar.
//   - API calls → network-first; do NOT cache POST/PUT/DELETE.
//
// This is the v1 worker. When real offline-first attendance + queued
// mutations land, swap the navigation handler for a Workbox setup with
// IndexedDB-backed background sync.

const VERSION = "vidiyasetu-sw-v1";
const STATIC_CACHE = `${VERSION}-static`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const OFFLINE_URL = "/offline";

// Pre-cache the offline shell + a couple of essentials so the user
// sees a friendly screen even on the first cold offline load.
const PRECACHE_URLS = ["/offline", "/icon.svg", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !k.startsWith(VERSION))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.endsWith(".svg") || url.pathname.endsWith(".woff2");
}

function isAPI(url) {
  return url.pathname.startsWith("/api/");
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return; // never cache mutations
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return; // skip cross-origin

  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (isAPI(url)) {
    event.respondWith(networkFirst(request, RUNTIME_CACHE, 5000));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(navigationHandler(request));
    return;
  }

  event.respondWith(networkFirst(request, RUNTIME_CACHE, 5000));
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    return cached || Response.error();
  }
}

async function networkFirst(request, cacheName, timeoutMs) {
  const cache = await caches.open(cacheName);
  try {
    const fetchPromise = fetch(request).then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    });
    const timed = new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeoutMs));
    return await Promise.race([fetchPromise, timed]);
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw new Error("network-first failed and no cache hit");
  }
}

async function navigationHandler(request) {
  try {
    const fresh = await fetch(request);
    const cache = await caches.open(RUNTIME_CACHE);
    cache.put(request, fresh.clone());
    return fresh;
  } catch {
    const cache = await caches.open(RUNTIME_CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const offline = await caches.match(OFFLINE_URL);
    if (offline) return offline;
    return new Response("Offline — and no cached page available.", {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "text/plain" },
    });
  }
}

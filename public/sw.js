/*
 * Offline-first service worker for the statically exported app.
 * - Precache: all routes + manifest + icons (app shell).
 * - Runtime: same-origin GETs are cached stale-while-revalidate, so JS/CSS
 *   chunks land in the cache on first use and every later visit works with
 *   no network at all.
 */
const CACHE = "dart-scorer-v1";

// Relative to this script's own URL, so the same file precaches correctly
// whether the app is served from the domain root or a subpath like
// /focus-timer/ (GitHub Pages) — no build-time patching needed.
const PRECACHE = [
  "./",
  "stats/",
  "players/",
  "settings/",
  "play/x01/",
  "play/cricket/",
  "play/around-the-clock/",
  "play/shanghai/",
  "play/killer/",
  "play/halve-it/",
  "play/bermuda/",
  "play/jdc/",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

// Resolved once at startup: the app's home URL under whatever scope this SW
// controls (root or subpath) — used as the offline navigation fallback.
const HOME_URL = new URL(".", self.registration.scope).toString();

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    // Network first for pages so updates arrive; cached shell when offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match(HOME_URL))),
    );
    return;
  }

  // Assets: stale-while-revalidate.
  event.respondWith(
    caches.match(req).then((hit) => {
      const refresh = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || refresh;
    }),
  );
});

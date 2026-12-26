/**
 * public/sw.js - service worker PWA Database Fosil TBM ALERT.
 * Strategi: network-first untuk navigasi & API (data selalu segar),
 * cache-first untuk aset statis (ikon, logo, font).
 */
const CACHE = "fosil-alert-v1";
const STATIS = [
  "/tbm-48.png",
  "/tbm-96.png",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(STATIS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Aset statis: cache-first.
  if (url.pathname.startsWith("/_next/static") || STATIS.some((p) => url.pathname === p)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const salin = res.clone();
            caches.open(CACHE).then((c) => c.put(req, salin));
            return res;
          })
      )
    );
    return;
  }

  // Halaman & API: network-first, fallback cache saat offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (req.mode === "navigate" || url.pathname.startsWith("/api/"))) {
          const salin = res.clone();
          caches.open(CACHE).then((c) => c.put(req, salin));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});

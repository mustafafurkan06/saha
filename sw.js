// ============================================================
// SAHA Service Worker — PWA çevrimdışı destek + önbellek
// Strateji:
//  - Statik varlıklar (html/css/js/ikon): cache-first (hızlı açılış)
//  - /api/* istekleri: asla önbelleğe alınmaz (her zaman ağ)
//  - Yeni sürümde eski cache temizlenir
// ============================================================
const VERSION = 'saha-v9';
const STATIC_ASSETS = [
  './index.html',
  './oynamadi.html',
  './data/oynamadi.js',
  './css/themes.css',
  './css/ads.css',
  './js/saha-core.js',
  './js/players.js',
  './js/api-integration.js',
  './js/game-extras.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/og-saha.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(STATIC_ASSETS).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // API istekleri her zaman ağdan — önbelleğe alma
  if (url.pathname.startsWith('/api/')) return;

  // Sadece kendi origin'imiz + statik dosyaları önbelleğe al
  const isStatic = /\.(?:html|css|js|png|jpg|svg|webmanifest|woff2?)$/i.test(url.pathname);
  if (url.origin !== self.location.origin || !isStatic) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const fetched = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});

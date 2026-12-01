// Service worker: makes Splitskampioen work offline.
// Bump VERSION when files are added or removed; changed files are refreshed automatically (stale-while-revalidate).
const VERSION = 'v1';
const CACHE = `splitskampioen-${VERSION}`;
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './js/core/base.js',
  './js/services/questions.js',
  './js/services/badges.js',
  './js/services/storage.js',
  './js/services/themes.js',
  './js/services/sound.js',
  './js/components/dk-feedback.js',
  './js/components/dk-confetti.js',
  './js/components/dk-number-pad.js',
  './js/components/dk-track.js',
  './js/components/dk-bond.js',
  './js/components/dk-dot-frame.js',
  './js/components/dk-exercise.js',
  './js/components/dk-start-screen.js',
  './js/components/dk-path.js',
  './js/components/dk-result-screen.js',
  './js/components/dk-trophies.js',
  './js/app.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('splitskampioen-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') return cache.match('./index.html');
      return Response.error();
    }),
  );
});

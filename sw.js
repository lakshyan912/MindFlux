/**
 * MindFlux Service Worker — Offline-First Caching, Safe Updates & Notification Delivery
 */
const CACHE_VERSION = 'mindflux-v20261229-4';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './logo.png',
  './flux-it-icon.png',
  './flux-calendar-icon.svg',
  './flux-capsule-icon.svg',
  './flux-vault-icon-v2.svg',
  './flux-together-icon.svg',
  './flux-replay-icon.svg',
  './flux-snap-icon.svg',
  './js/mindflux_core.js',
  './js/sound.js',
  './js/autocorrect.js',
  './js/synthesizer.js',
  './js/auth_config.js',
  './js/cloud_bridge.js',
  './js/flux_capsule.js',
  './js/flux_vault.js',
  './js/flux_together.js',
  './js/flux_replay.js',
  './js/snap_flux.js',
  './js/flux_calendar.js',
  './js/auth_home.js',
  './js/app.js',
  './js/flux_agent.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Network-first for HTML navigations so new deployments never leave users stuck
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Version-aware cache lookup: exact ?v= match first, network on new deploy, ignoreSearch only when offline
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      });
      if (cached) {
        fetchPromise.catch(() => {});
        return cached;
      }
      return fetchPromise.catch(() => caches.match(req, { ignoreSearch: true }));
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./index.html#/dashboard');
      return undefined;
    })
  );
});

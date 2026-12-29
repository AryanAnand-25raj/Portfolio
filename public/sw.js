/* eslint-disable no-restricted-globals */
const CACHE_NAME = 'aryan-portfolio-v2';
const CORE_ASSETS = ['/', '/favicon.svg', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith('aryan-portfolio-') && key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Keep the HTML and React bundles on the same release. Use cached HTML offline only.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(async (response) => {
      if (response.ok && url.pathname === '/' && !url.search) {
        const copy = response.clone();
        await caches.open(CACHE_NAME).then(cache => cache.put('/', copy)).catch(() => {});
      }
      return response;
    }).catch(async () => (await caches.match(request)) || Response.error()));
    return;
  }
  if (!['style', 'script', 'image', 'font'].includes(request.destination)) return;

  // Stale-while-revalidate for static assets only.
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || Response.error());

      return cached || networkFetch;
    })
  );
});

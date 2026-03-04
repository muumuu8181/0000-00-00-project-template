const CACHE_NAME = 'music-app-v1';
const ASSETS = [
  './',
  './index.html'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Best effort caching
      return cache.addAll(ASSETS).catch(e => console.warn("Failed to cache some assets:", e));
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Cache audio files (runtime caching)
  if (url.pathname.endsWith('.mp3') || url.pathname.endsWith('.ogg')) {
      event.respondWith(
          caches.match(event.request).then((response) => {
              return response || fetch(event.request).then((fetchRes) => {
                  // Only cache valid responses
                  if (!fetchRes || fetchRes.status !== 200 || (fetchRes.type !== 'basic' && fetchRes.type !== 'cors')) {
                      return fetchRes;
                  }

                  const responseToCache = fetchRes.clone();
                  caches.open(CACHE_NAME).then((cache) => {
                      try {
                          cache.put(event.request, responseToCache);
                      } catch (e) {
                          console.warn("Failed to cache audio:", e);
                      }
                  });
                  return fetchRes;
              });
          })
      );
      return;
  }

  // Network First, Cache Fallback (and Cache on Success)
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Check if we received a valid response
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        // Clone the response
        const responseToCache = response.clone();

        caches.open(CACHE_NAME)
          .then((cache) => {
            cache.put(event.request, responseToCache);
          });

        return response;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});

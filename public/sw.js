const CACHE_PREFIX = 'jupiter-classes-static-'
const CACHE_NAME = CACHE_PREFIX + 'v4'
const STATIC_ASSETS = ['/offline.html', '/manifest.json', '/logo.jpg', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/offline.html', { cacheName: CACHE_NAME })))
    return
  }
  if (!STATIC_ASSETS.includes(new URL(request.url).pathname)) return
  event.respondWith(caches.match(request, { cacheName: CACHE_NAME }).then((cached) => cached || fetch(request)))
})

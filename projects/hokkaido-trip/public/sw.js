const scope = self.registration.scope
const cachePrefix = `hokkaido:${scope}:`
const cacheName = `${cachePrefix}v1`
const entry = new URL('index.html', scope).href

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    const response = await fetch(entry, { cache: 'reload' })
    if (!response.ok) throw new Error('Unable to load the app shell')

    // Vite writes the versioned entry JS and CSS into the built HTML. Precache them
    // before activation so the first successful visit is sufficient for offline use.
    const html = await response.clone().text()
    const assets = Array.from(html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g), ([, asset]) => asset)
    await cache.addAll([...assets, './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'])
    await cache.put(entry, response)
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName).map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    if (request.mode === 'navigate') {
      // Keep the installed shell as a fallback during navigation without a network.
      try {
        const response = await fetch(request)
        if (response.ok) return response
      } catch {
        // Offline navigation falls back to the app shell, and HashRouter selects the page.
      }
      return (await cache.match(entry)) ?? Response.error()
    }

    const cached = await cache.match(request)
    if (cached) return cached
    const response = await fetch(request)
    // Partial audio responses cannot be put into Cache Storage.
    if (response.status === 200) await cache.put(request, response.clone())
    return response
  })())
})

/* QuietMap service worker: lets the app open offline once it has been visited.
 * - pages: network first, cached copy when offline
 * - same-site files (scripts, styles, fonts, icons): cached copy first, refreshed in the background
 * - map tiles you have already viewed: kept (up to 300), so familiar areas still draw offline
 * Anything else (other sites' APIs) is left alone. */
const APP = 'quietmap-app-v1'
const TILES = 'quietmap-tiles-v1'
const MAX_TILES = 300

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![APP, TILES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function trim(cache) {
  const keys = await cache.keys()
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_TILES)).map((k) => cache.delete(k)))
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)

  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    event.respondWith(
      caches.open(TILES).then(async (cache) => {
        const hit = await cache.match(req)
        if (hit) return hit
        const res = await fetch(req)
        if (res.ok || res.type === 'opaque') {
          cache.put(req, res.clone())
          trim(cache)
        }
        return res
      }),
    )
    return
  }

  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(APP).then((c) => c.put(self.registration.scope, copy))
          return res
        })
        .catch(() => caches.match(self.registration.scope)),
    )
    return
  }

  event.respondWith(
    caches.open(APP).then(async (cache) => {
      const hit = await cache.match(req)
      const refresh = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone())
          return res
        })
        .catch(() => hit)
      return hit || refresh
    }),
  )
})

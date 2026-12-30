// Pages: network first, so an update is seen at once. Built files: their name changes with their content, so the cache is safe.
const CACHE = 'farmacia-ai-2'

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const page = await fetch('/', { cache: 'reload' })
    await cache.put('/', page.clone())
    const files = [...(await page.text()).matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((match) => match[1])
    await cache.addAll(files)
    // The fonts are named inside the style sheet.
    const styles = await Promise.all(files.filter((file) => file.endsWith('.css')).map(async (file) => (await caches.match(file)).text()))
    await cache.addAll([...styles.join('').matchAll(/url\(["']?(\/assets\/[^"')]+-latin-(?!ext)[^"')]+\.woff2)/g)].map((match) => match[1]))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key)
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const page = await fetch(request)
        if (page.ok && url.pathname === '/') (await caches.open(CACHE)).put('/', page.clone())
        return page
      } catch {
        return (await caches.match('/')) ?? Response.error()
      }
    })())
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith((async () => {
      const saved = await caches.match(request, { ignoreVary: true })
      if (saved) return saved
      const file = await fetch(request)
      if (file.ok) (await caches.open(CACHE)).put(request, file.clone())
      return file
    })())
  }
})

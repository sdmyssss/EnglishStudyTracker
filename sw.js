const CACHE = 'eigokiso-v1';
const FILES = ['./', './index.html', './data.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// オンラインなら最新を取得し、失敗や3秒以上の遅延時は保存分を使う
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request).then(async r => {
      if (r.ok) await cache.put(e.request, r.clone());
      return r;
    });
    const slow = new Promise((_, reject) => setTimeout(reject, 3000));
    try {
      return await Promise.race([net, slow]);
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) || net;
    }
  })());
});

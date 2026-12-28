// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-5';
const FILES = ['./', 'index.html', 'foto.jpg?v=5', 'lang.js?v=5', 'menu.js?v=5', 'demo.js?v=5', 'art.js?v=5', 'beasts.js?v=5', 'back.js?v=5', 'paint.js?v=5', 'cast.js?v=5', 'intro.js?v=5', 'climb.js?v=5', 'finale.js?v=5', 'map.js?v=5', 'stage1.js?v=5', 'stage2.js?v=5', 'story.js?v=5', 'game.js?v=5', 'install.js?v=5', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('masal4-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))
  );
});

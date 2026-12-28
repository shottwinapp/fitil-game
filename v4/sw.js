// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-4';
const FILES = ['./', 'index.html', 'foto.jpg?v=4', 'lang.js?v=4', 'menu.js?v=4', 'demo.js?v=4', 'art.js?v=4', 'beasts.js?v=4', 'back.js?v=4', 'paint.js?v=4', 'cast.js?v=4', 'intro.js?v=4', 'climb.js?v=4', 'finale.js?v=4', 'map.js?v=4', 'story.js?v=4', 'stage1.js?v=4', 'game.js?v=4', 'install.js?v=4', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

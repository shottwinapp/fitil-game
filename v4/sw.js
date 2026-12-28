// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-2';
const FILES = ['./', 'index.html', 'foto.jpg?v=2', 'lang.js?v=2', 'menu.js?v=2', 'demo.js?v=2', 'art.js?v=2', 'beasts.js?v=2', 'back.js?v=2', 'paint.js?v=2', 'cast.js?v=2', 'intro.js?v=2', 'climb.js?v=2', 'finale.js?v=2', 'map.js?v=2', 'story.js?v=2', 'game.js?v=2', 'install.js?v=2', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

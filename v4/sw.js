// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-6';
const FILES = ['./', 'index.html', 'foto.jpg?v=6', 'lang.js?v=6', 'menu.js?v=6', 'demo.js?v=6', 'art.js?v=6', 'beasts.js?v=6', 'back.js?v=6', 'paint.js?v=6', 'cast.js?v=6', 'intro.js?v=6', 'climb.js?v=6', 'finale.js?v=6', 'map.js?v=6', 'stage1.js?v=6', 'stage2.js?v=6', 'stage3.js?v=6', 'story.js?v=6', 'game.js?v=6', 'install.js?v=6', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

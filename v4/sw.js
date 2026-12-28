// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-8';
const FILES = ['./', 'index.html', 'foto.jpg?v=8', 'lang.js?v=8', 'menu.js?v=8', 'demo.js?v=8', 'art.js?v=8', 'beasts.js?v=8', 'back.js?v=8', 'paint.js?v=8', 'cast.js?v=8', 'intro.js?v=8', 'climb.js?v=8', 'finale.js?v=8', 'map.js?v=8', 'stage1.js?v=8', 'stage2.js?v=8', 'stage3.js?v=8', 'stage4.js?v=8', 'story.js?v=8', 'game.js?v=8', 'install.js?v=8', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

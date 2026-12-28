// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-9';
const FILES = ['./', 'index.html', 'foto.jpg?v=9', 'lang.js?v=9', 'menu.js?v=9', 'demo.js?v=9', 'art.js?v=9', 'beasts.js?v=9', 'back.js?v=9', 'paint.js?v=9', 'cast.js?v=9', 'intro.js?v=9', 'climb.js?v=9', 'finale.js?v=9', 'map.js?v=9', 'stage1.js?v=9', 'stage2.js?v=9', 'stage3.js?v=9', 'stage4.js?v=9', 'films.js?v=9', 'story.js?v=9', 'game.js?v=9', 'install.js?v=9', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

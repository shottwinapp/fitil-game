// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-10';
const FILES = ['./', 'index.html', 'foto.jpg?v=10', 'lang.js?v=10', 'menu.js?v=10', 'demo.js?v=10', 'art.js?v=10', 'beasts.js?v=10', 'back.js?v=10', 'paint.js?v=10', 'cast.js?v=10', 'intro.js?v=10', 'climb.js?v=10', 'finale.js?v=10', 'map.js?v=10', 'stage1.js?v=10', 'stage2.js?v=10', 'stage3.js?v=10', 'stage4.js?v=10', 'films.js?v=10', 'stage5.js?v=10', 'story.js?v=10', 'game.js?v=10', 'install.js?v=10', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

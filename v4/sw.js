// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-11';
const FILES = ['./', 'index.html', 'foto.jpg?v=11', 'lang.js?v=11', 'menu.js?v=11', 'demo.js?v=11', 'art.js?v=11', 'beasts.js?v=11', 'back.js?v=11', 'paint.js?v=11', 'cast.js?v=11', 'intro.js?v=11', 'climb.js?v=11', 'finale.js?v=11', 'map.js?v=11', 'stage1.js?v=11', 'stage2.js?v=11', 'stage3.js?v=11', 'stage4.js?v=11', 'films.js?v=11', 'stage5.js?v=11', 'stage6.js?v=11', 'stage7.js?v=11', 'stage8.js?v=11', 'stage9.js?v=11', 'stage10.js?v=11', 'story.js?v=11', 'game.js?v=11', 'install.js?v=11', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

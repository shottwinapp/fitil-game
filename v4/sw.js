// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-12';
const FILES = ['./', 'index.html', 'foto.jpg?v=12', 'lang.js?v=12', 'menu.js?v=12', 'demo.js?v=12', 'art.js?v=12', 'beasts.js?v=12', 'back.js?v=12', 'paint.js?v=12', 'cast.js?v=12', 'intro.js?v=12', 'climb.js?v=12', 'finale.js?v=12', 'map.js?v=12', 'stage1.js?v=12', 'stage2.js?v=12', 'stage3.js?v=12', 'stage4.js?v=12', 'films.js?v=12', 'stage5.js?v=12', 'stage6.js?v=12', 'stage7.js?v=12', 'stage8.js?v=12', 'stage9.js?v=12', 'stage10.js?v=12', 'sounds.js?v=12', 'story.js?v=12', 'game.js?v=12', 'install.js?v=12', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

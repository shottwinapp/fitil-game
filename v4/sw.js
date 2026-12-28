// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-7';
const FILES = ['./', 'index.html', 'foto.jpg?v=7', 'lang.js?v=7', 'menu.js?v=7', 'demo.js?v=7', 'art.js?v=7', 'beasts.js?v=7', 'back.js?v=7', 'paint.js?v=7', 'cast.js?v=7', 'intro.js?v=7', 'climb.js?v=7', 'finale.js?v=7', 'map.js?v=7', 'stage1.js?v=7', 'stage2.js?v=7', 'stage3.js?v=7', 'story.js?v=7', 'game.js?v=7', 'install.js?v=7', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

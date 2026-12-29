// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-18';
const FILES = ['./', 'index.html', 'foto.jpg?v=18', 'lang.js?v=18', 'menu.js?v=18', 'demo.js?v=18', 'art.js?v=18', 'beasts.js?v=18', 'back.js?v=18', 'paint.js?v=18', 'cast.js?v=18', 'intro.js?v=18', 'climb.js?v=18', 'finale.js?v=18', 'map.js?v=18', 'stage1.js?v=18', 'stage2.js?v=18', 'stage3.js?v=18', 'stage4.js?v=18', 'films.js?v=18', 'stage5.js?v=18', 'stage6.js?v=18', 'stage7.js?v=18', 'stage8.js?v=18', 'stage9.js?v=18', 'stage10.js?v=18', 'sounds.js?v=18', 'story.js?v=18', 'music.js?v=18', 'arena.js?v=18', 'game.js?v=18', 'paylas.js?v=18', 'install.js?v=18', 'oyuncu.js?v=18', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

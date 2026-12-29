// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-14';
const FILES = ['./', 'index.html', 'foto.jpg?v=14', 'lang.js?v=14', 'menu.js?v=14', 'demo.js?v=14', 'art.js?v=14', 'beasts.js?v=14', 'back.js?v=14', 'paint.js?v=14', 'cast.js?v=14', 'intro.js?v=14', 'climb.js?v=14', 'finale.js?v=14', 'map.js?v=14', 'stage1.js?v=14', 'stage2.js?v=14', 'stage3.js?v=14', 'stage4.js?v=14', 'films.js?v=14', 'stage5.js?v=14', 'stage6.js?v=14', 'stage7.js?v=14', 'stage8.js?v=14', 'stage9.js?v=14', 'stage10.js?v=14', 'sounds.js?v=14', 'story.js?v=14', 'music.js?v=14', 'arena.js?v=14', 'game.js?v=14', 'paylas.js?v=14', 'install.js?v=14', 'oyuncu.js?v=14', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

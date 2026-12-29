// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-15';
const FILES = ['./', 'index.html', 'foto.jpg?v=15', 'lang.js?v=15', 'menu.js?v=15', 'demo.js?v=15', 'art.js?v=15', 'beasts.js?v=15', 'back.js?v=15', 'paint.js?v=15', 'cast.js?v=15', 'intro.js?v=15', 'climb.js?v=15', 'finale.js?v=15', 'map.js?v=15', 'stage1.js?v=15', 'stage2.js?v=15', 'stage3.js?v=15', 'stage4.js?v=15', 'films.js?v=15', 'stage5.js?v=15', 'stage6.js?v=15', 'stage7.js?v=15', 'stage8.js?v=15', 'stage9.js?v=15', 'stage10.js?v=15', 'sounds.js?v=15', 'story.js?v=15', 'music.js?v=15', 'arena.js?v=15', 'game.js?v=15', 'paylas.js?v=15', 'install.js?v=15', 'oyuncu.js?v=15', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

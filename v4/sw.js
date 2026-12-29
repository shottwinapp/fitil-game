// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-16';
const FILES = ['./', 'index.html', 'foto.jpg?v=16', 'lang.js?v=16', 'menu.js?v=16', 'demo.js?v=16', 'art.js?v=16', 'beasts.js?v=16', 'back.js?v=16', 'paint.js?v=16', 'cast.js?v=16', 'intro.js?v=16', 'climb.js?v=16', 'finale.js?v=16', 'map.js?v=16', 'stage1.js?v=16', 'stage2.js?v=16', 'stage3.js?v=16', 'stage4.js?v=16', 'films.js?v=16', 'stage5.js?v=16', 'stage6.js?v=16', 'stage7.js?v=16', 'stage8.js?v=16', 'stage9.js?v=16', 'stage10.js?v=16', 'sounds.js?v=16', 'story.js?v=16', 'music.js?v=16', 'arena.js?v=16', 'game.js?v=16', 'paylas.js?v=16', 'install.js?v=16', 'oyuncu.js?v=16', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

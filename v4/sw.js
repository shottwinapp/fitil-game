// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-13';
const FILES = ['./', 'index.html', 'foto.jpg?v=13', 'lang.js?v=13', 'menu.js?v=13', 'demo.js?v=13', 'art.js?v=13', 'beasts.js?v=13', 'back.js?v=13', 'paint.js?v=13', 'cast.js?v=13', 'intro.js?v=13', 'climb.js?v=13', 'finale.js?v=13', 'map.js?v=13', 'stage1.js?v=13', 'stage2.js?v=13', 'stage3.js?v=13', 'stage4.js?v=13', 'films.js?v=13', 'stage5.js?v=13', 'stage6.js?v=13', 'stage7.js?v=13', 'stage8.js?v=13', 'stage9.js?v=13', 'stage10.js?v=13', 'sounds.js?v=13', 'story.js?v=13', 'music.js?v=13', 'arena.js?v=13', 'game.js?v=13', 'install.js?v=13', 'oyuncu.js?v=13', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

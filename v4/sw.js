// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-19';
const FILES = ['./', 'index.html', 'foto.jpg?v=19', 'lang.js?v=19', 'menu.js?v=19', 'demo.js?v=19', 'art.js?v=19', 'beasts.js?v=19', 'back.js?v=19', 'paint.js?v=19', 'cast.js?v=19', 'intro.js?v=19', 'climb.js?v=19', 'finale.js?v=19', 'map.js?v=19', 'stage1.js?v=19', 'stage2.js?v=19', 'stage3.js?v=19', 'stage4.js?v=19', 'films.js?v=19', 'stage5.js?v=19', 'stage6.js?v=19', 'stage7.js?v=19', 'stage8.js?v=19', 'stage9.js?v=19', 'stage10.js?v=19', 'sounds.js?v=19', 'story.js?v=19', 'music.js?v=19', 'arena.js?v=19', 'rakipler.js?v=19', 'savas.js?v=19', 'turnuva.js?v=19', 'game.js?v=19', 'paylas.js?v=19', 'install.js?v=19', 'oyuncu.js?v=19', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-17';
const FILES = ['./', 'index.html', 'foto.jpg?v=17', 'lang.js?v=17', 'menu.js?v=17', 'demo.js?v=17', 'art.js?v=17', 'beasts.js?v=17', 'back.js?v=17', 'paint.js?v=17', 'cast.js?v=17', 'intro.js?v=17', 'climb.js?v=17', 'finale.js?v=17', 'map.js?v=17', 'stage1.js?v=17', 'stage2.js?v=17', 'stage3.js?v=17', 'stage4.js?v=17', 'films.js?v=17', 'stage5.js?v=17', 'stage6.js?v=17', 'stage7.js?v=17', 'stage8.js?v=17', 'stage9.js?v=17', 'stage10.js?v=17', 'sounds.js?v=17', 'story.js?v=17', 'music.js?v=17', 'arena.js?v=17', 'game.js?v=17', 'paylas.js?v=17', 'install.js?v=17', 'oyuncu.js?v=17', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, oyun internetsiz de açılır.
const CACHE = 'masal4-20';
const FILES = ['./', 'index.html', 'foto.jpg?v=20', 'lang.js?v=20', 'menu.js?v=20', 'demo.js?v=20', 'art.js?v=20', 'beasts.js?v=20', 'back.js?v=20', 'paint.js?v=20', 'cast.js?v=20', 'bomba.js?v=20', 'intro.js?v=20', 'climb.js?v=20', 'finale.js?v=20', 'map.js?v=20', 'stage1.js?v=20', 'stage2.js?v=20', 'stage3.js?v=20', 'stage4.js?v=20', 'films.js?v=20', 'stage5.js?v=20', 'stage6.js?v=20', 'stage7.js?v=20', 'stage8.js?v=20', 'stage9.js?v=20', 'stage10.js?v=20', 'sounds.js?v=20', 'story.js?v=20', 'music.js?v=20', 'arena.js?v=20', 'rakipler.js?v=20', 'savas.js?v=20', 'turnuva.js?v=20', 'bayrak.js?v=20', 'lig.js?v=20', 'ipucu.js?v=20', 'kart.js?v=20', 'game.js?v=20', 'paylas.js?v=20', 'install.js?v=20', 'oyuncu.js?v=20', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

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

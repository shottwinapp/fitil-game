'use strict';
const STAGE_FILMS = {}; // bölüm öncesi filmler: films.js doldurur, story.js oynatır
/* 1. bölüm, Yılanlarla dans: açık arazi, çalılar, kayalar, yılanlar ve tıslama */

/* ---------- Açık arazi; 1 birim bir kare ---------- */
const GRASS = ['#a9c86a', '#b4d076'];
function treeTop(g, x, y, r, s, dark) { // yukarıdan bakılan ağaç
  const c = dark ? ['#16342f', '#1f463b', '#2b5a47'] : ['#23503f', '#34704f', '#5c9a5c'];
  disc(g, x + r * .12, y + r * .2, r * 1.02, r, 'rgba(12,28,30,.35)');
  for (let i = 0; i < 7; i++) { const a = i * .9 + s; disc(g, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, r * .56, r * .54, c[0]); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + s * 2; disc(g, x + Math.cos(a) * r * .38 - r * .08, y + Math.sin(a) * r * .38 - r * .1, r * .42, r * .4, c[1]); }
  for (let i = 0; i < 5; i++) { const a = i * 1.3 + s * 3; disc(g, x + Math.cos(a) * r * .24 - r * .2, y + Math.sin(a) * r * .24 - r * .24, r * .22, r * .2, c[2]); }
}
function rockAt(g, x, y, s, [edge, mid, hi, low, moss] = ['#4b4463', '#8e86a0', '#c9c0cf', '#6d6584', '#6f9a4c']) { // kırılmayan kaya
  const j = k => (rnd(s * 9 + k) - .5) * .1;
  disc(g, x + .54, y + .8, .47, .17, 'rgba(38,58,44,.4)');
  const P = [[.05 + j(1), .62], [.12 + j(2), .3 + j(3)], [.36 + j(4), .08], [.66 + j(5), .07 + j(6) * .5], [.9 + j(7), .32], [.95, .64], [.78, .9], [.22, .91]].map(([a, b]) => [x + a, y + b]);
  poly(g, P, edge);
  const inner = P.map(([a, b]) => [x + .5 + (a - x - .5) * .9, y + .48 + (b - y - .5) * .88]);
  poly(g, inner, mid);
  poly(g, [inner[1], inner[2], inner[3], [x + .58, y + .4], [x + .28, y + .46]], hi);
  poly(g, [inner[4], inner[5], inner[6], [x + .6, y + .62], [x + .58, y + .4]], low);
  line(g, [[x + .3, y + .5], [x + .42, y + .62], [x + .38, y + .76]], 'rgba(60,50,82,.55)', .025);
  for (let i = 0; i < 5; i++) disc(g, x + .16 + i * .1, y + .86 - rnd(s + i) * .06, .08, .05, moss); // dibinde yosun
}
function meadowGround(g) {
  g.fillStyle = GRASS[0]; g.fillRect(0, 0, COLS, ROWS);
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if ((x + y) % 2) { g.fillStyle = GRASS[1]; g.fillRect(x, y, 1, 1); } // kareler hafifçe belli
  for (let i = 0; i < 46; i++) { const x = rnd(i) * COLS, y = rnd(i + 50) * ROWS, r = .7 + rnd(i + 90) * 1.5, c = ['255,240,150', '70,130,80', '230,200,110', '120,170,90'][i % 4]; disc(g, x, y, r, r * .7, rg(g, x, y, r, `rgba(${c},.26)`, `rgba(${c},0)`)); }
  for (let i = 0; i < 520; i++) { // otlar
    const x = 1 + rnd(i + 3) * (COLS - 2), y = 1.1 + rnd(i + 700) * (ROWS - 2.1), l = .07 + rnd(i + 9) * .1;
    line(g, [[x, y], [x + (rnd(i) - .5) * .09, y - l]], i % 3 ? 'rgba(86,128,62,.6)' : 'rgba(240,240,160,.75)', .025);
  }
  for (let i = 0; i < 74; i++) { // çiçekler
    const x = 1.1 + rnd(i + 21) * (COLS - 2.2), y = 1.1 + rnd(i + 321) * (ROWS - 2.2), c = ['#fff8ec', '#f59ab0', '#ffd45e', '#b79af0'][i % 4];
    for (let k = 0; k < 5; k++) disc(g, x + Math.cos(k * 1.257) * .045, y + Math.sin(k * 1.257) * .04, .032, .03, c);
    disc(g, x, y, .024, .022, i % 4 === 2 ? '#c9762c' : '#ffc64a');
  }
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (isWall(x, y)) rockAt(g, x, y, x * 13 + y * 7);
  // Çevre: ağaç sırası
  const ring = []; for (let x = 0; x < COLS; x++) ring.push([x, 0], [x, ROWS - 1]); for (let y = 1; y < ROWS - 1; y++) ring.push([0, y], [COLS - 1, y]);
  for (const [x, y] of ring) { g.fillStyle = '#4c7a4c'; g.fillRect(x, y, 1.02, 1.02); }
  for (const [x, y] of ring.sort((a, b) => a[1] - b[1])) treeTop(g, x + .5, y + .46, .5 + rnd(x * 3 + y) * .05, x * 1.7 + y * 2.3);
}
function meadowBack(g, w, h, t) { // tahtanın dışı: koyu orman, yazılar üstünde okunur
  g.fillStyle = '#122b29'; g.fillRect(0, 0, w, h);
  g.scale(t, t);
  for (let y = 0; y < h / t + 1; y++) for (let x = 0; x < w / t + 1; x++) treeTop(g, x + (y % 2) * .5, y * .9, .6, x * 2.1 + y * 1.3, true);
  g.fillStyle = 'rgba(12,24,34,.5)'; g.fillRect(0, 0, w / t + 1, h / t + 1);
}
function bushArt(g, s, [edge, low, mid, leaf, tip] = ['#1d3f36', '#2f6b48', '#458a52', '#5fa35a', '#8cc26a'], berries = ['#f27a9a', '#ffd45e', '#e8554e']) { // kırılabilen çalı
  disc(g, .52, .86, .44, .12, 'rgba(38,58,44,.45)');
  const ball = (x, y, r, c) => disc(g, x, y, r, r * .95, c), P = [[.26, .62, .25], [.74, .62, .25], [.5, .66, .28], [.34, .38, .25], [.66, .37, .25], [.5, .28, .22]];
  for (const [x, y, r] of P) ball(x, y, r + .045, edge);
  for (const [x, y, r] of P) ball(x, y, r, low);
  for (const [x, y, r] of P) ball(x - .04, y - .05, r * .66, mid);
  for (let i = 0; i < 16; i++) { const x = .16 + rnd(s + i) * .64, y = .16 + rnd(s + i + 40) * .56; g.beginPath(); g.ellipse(x, y, .055, .028, rnd(i + s) * 3, 0, 6.29); g.fillStyle = i % 2 ? tip : leaf; g.fill(); }
  const c = berries[s % 3];
  for (let i = 0; i < 6; i++) { const x = .2 + rnd(s + i * 3 + 7) * .58, y = .18 + rnd(s + i * 5 + 2) * .54; disc(g, x, y, .052, .05, edge); disc(g, x, y, .042, .04, c); disc(g, x - .012, y - .014, .014, .013, '#fff6e2'); }
}
// Bölümlerin arazileri: zemin, tahtanın dışı, kırılabilenler, Emrah'ın ışığı, kırılınca saçılan renk
const LANDS = { meadow: { ground: meadowGround, back: meadowBack, bush: bushArt, glow: '255,244,190,.3', dust: '#4f9a4e' } };

/* ---------- Yılanlar ---------- */
const SKINS = [['#e8862e', '#8c3f1c', '#ffd08a'], ['#d8475a', '#7a1f3c', '#ffc0b0'], ['#7a5ad0', '#3c2a80', '#d9c8ff']], COBRA = ['#39304f', '#17122a', '#f6c84c'];
const BODY = 27, GAP = .075; // gövde uzunluğu, iz noktası; aralıkları
function crawl(b) { // gövde başın geçtiği yolu izler
  const t = b.trail || (b.trail = []), p = t[0];
  if (p && Math.hypot(b.x - p[0], b.y - p[1]) < GAP) return;
  t.unshift([b.x, b.y]); b.steps = (b.steps || 0) + 1;
  if (t.length > BODY) t.pop();
}
const midBody = b => b.trail?.[13]; // ateş ve temas gövdenin ortasında da geçerli
const snakeHits = (b, x, y) => Math.hypot(b.x - x, b.y - y) < .52 || !!midBody(b) && Math.hypot(midBody(b)[0] - x, midBody(b)[1] - y) < .36;

// Hizaya gelince durur, tıslar, sonra düz atılır. true: bu adımı yılan kendisi yönetti
function stepSnake(b, kind, dt, free) {
  if (b.hiss > 0) {
    if ((b.hiss -= dt) > 0) return true;
    b.dash = kind.dash; b.angry = true;
  }
  if (b.angry) {
    if (b.dash > 0 && free(b.fx + b.dx, b.fy + b.dy)) { b.dash--; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy; return true; }
    b.angry = false; b.rest = kind.rest;
  }
  if (b.rest > 0 || player.safe > 0) return false;
  const aim = sight(b);
  if (!aim || Math.hypot(player.x - b.x, player.y - b.y) > kind.sees) return false;
  [b.dx, b.dy] = aim; b.hiss = kind.hiss;
  hissSound(.3, kind.hiss, b.x - player.x, true);
  return true;
}

let hissWait = 0;
function hissNear(dt) { // en yakın yılan yaklaştıkça tıslama sıklaşır ve yükselir
  if ((hissWait -= dt) > 0) return;
  let d = 9, near = null;
  for (const b of foes) if (FOES[b.type].dash) { const q = Math.hypot(b.x - player.x, b.y - player.y); if (q < d) { d = q; near = b; } }
  if (!near || d > 6.5) { hissWait = .3; return; }
  const p = 1 - d / 6.5;
  if (!near.hiss || near.hiss <= 0) hissSound(.015 + p * p * .15, .35 + p * .35, near.x - player.x);
  hissWait = 2.4 - p * 1.7;
}
let hissBuf = null;
function hissSound(vol, dur, side, warn) {
  if (!conf.sound || !audio || audio.state !== 'running') return;
  const rate = audio.sampleRate, t = audio.currentTime;
  if (!hissBuf || hissBuf.sampleRate !== rate) { hissBuf = audio.createBuffer(1, rate, rate); const d = hissBuf.getChannelData(0); for (let i = 0; i < rate; i++) d[i] = Math.random() * 2 - 1; }
  const n = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  n.buffer = hissBuf; n.loop = true;
  f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(warn ? 4200 : 5200, t); f.frequency.linearRampToValueAtTime(warn ? 7600 : 6200, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * (warn ? .3 : .25)); if (warn) g.gain.setValueAtTime(vol, t + dur * .8); g.gain.linearRampToValueAtTime(.0001, t + dur);
  let end = n.connect(f).connect(g);
  if (audio.createStereoPanner) { const p = audio.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, side / 6)); end = end.connect(p); }
  end.connect(audio.destination);
  n.start(t, Math.random() * .5); n.stop(t + dur + .02);
}

function drawSnake(g, b, cobra) { // (0,0) karenin sol üstü
  const [c, dark, light] = cobra ? COBRA : SKINS[(b.skin || 0) % SKINS.length], warn = b.hiss > 0, n = b.steps || 0, fat = cobra ? 1.15 : 1;
  const raw = [[b.x, b.y], ...(b.trail || [])], P = raw.map(([x, y], i) => { // iz boyunca kıvrılır
    const a = raw[Math.max(0, i - 1)], z = raw[Math.min(raw.length - 1, i + 1)], dx = a[0] - z[0], dy = a[1] - z[1], l = Math.hypot(dx, dy) || 1;
    const s = Math.sin((n - i) * .5 + (warn ? clock * 14 : 0)) * .15 * Math.min(1, i / 5) * (b.angry ? .4 : 1);
    return [x - b.x + .5 - dy / l * s, y - b.y + .56 + dx / l * s];
  });
  const wide = i => (.1 + .16 * Math.min(1, (P.length - i) / 9)) * fat;
  for (const [x, y] of P) disc(g, x + .03, y + .1, .13, .08, 'rgba(38,58,44,.22)');
  for (let i = P.length - 1; i > 0; i--) line(g, [P[i], P[i - 1]], dark, wide(i) + .07);
  for (let i = P.length - 1; i > 0; i--) line(g, [P[i], P[i - 1]], (n - i) % 5 < 2 ? light : c, wide(i));
  // Baş
  const s = 1 + (warn ? .18 + Math.sin(clock * 26) * .05 : 0);
  g.save(); g.translate(...P[0]); g.rotate(Math.atan2(b.dy, b.dx || (b.dy ? 0 : 1))); g.scale(s, s);
  if (warn || b.angry || Math.sin(clock * 5 + n) > .7) { line(g, [[.2, 0], [.36, 0]], '#e0304e', .035); line(g, [[.44, -.06], [.36, 0], [.44, .06]], '#e0304e', .03); }
  if (cobra) { disc(g, -.12, 0, .24, .32, dark); disc(g, -.12, 0, .2, .275, c); for (const k of [-1, 1]) { disc(g, -.14, k * .14, .07, .075, light); disc(g, -.14, k * .14, .035, .04, dark); } }
  disc(g, .06, 0, .23, .19, dark); disc(g, .06, 0, .195, .155, c); disc(g, .12, 0, .1, .07, light);
  for (const k of [-1, 1]) { disc(g, .1, k * .1, .062, .058, warn || b.angry ? '#ffe04a' : '#fffbe8'); disc(g, .125, k * .1, .02, .045, '#150f1e'); }
  g.restore();
  if (warn) warnMark(g);
}

function warnMark(g) { // sesi kapalı oynayan da uyarıyı görsün
  const y = -.22 + Math.sin(clock * 18) * .04; disc(g, .5, y, .2, .2, '#3b1026'); disc(g, .5, y, .165, .165, '#ff4d5e'); box(g, .47, y - .11, .06, .13, .02, '#fff'); disc(g, .5, y + .08, .034, .034, '#fff');
}

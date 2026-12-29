'use strict';
/* Bölüm öncesi filmler: önce oraya varış, sonra o yerin ipucu. Son plan, oyuncu başlama tuşuna basana kadar sürer.
   2. bölümün filmi stage2.js, köprüden düşme stage4.js içinde. */
Object.assign(PLATES, {
  meadowFar: [wide(2, 7), .8, (q, w) => {
    washRidge(q, w, 5.4, 1.3, 2.2, '216,170,150', '120,110,150', '250,214,170', .25); washRidge(q, w, 6.2, .7, 8.1, '170,186,120', '92,128,104', '240,220,150', .2);
    for (let i = 0; i < 16; i++) { const x = (rnd(i + 31) - .5) * w, h = .8 + rnd(i) * .8; i % 3 ? pine(q, x, 6.35, h, i % 2 ? '#4c7a68' : '#628c6c') : cypress(q, x, 6.35, h, i * 5); }
  }],
  meadowLand: [wide(5, 6), 1.2, (q, w) => {
    fp(q, `M${-w / 2},6.45 C-7,6.15 -3,6.5 0,6.3 C4,6.1 7,6.45 ${w / 2},6.25 L${w / 2},11 L${-w / 2},11Z`, lg(q, 0, 6.2, 0, 9, '#c6d47e', '#8fb866', '#4f8a58'), INK, .05);
    for (const [x, y, r, s] of [[-8.6, 6.75, .8, 3], [-5.9, 6.6, .55, 8], [2.6, 6.55, .5, 15], [6, 6.7, .75, 21], [9.2, 6.8, .9, 33]]) bush(q, x, y, r, s, MOSS, s % 2 ? '#e4586e' : '#f5d06a');
    for (let i = 0; i < 260; i++) { const x = (rnd(i) - .5) * w, y = 6.6 + rnd(i + 40) * 2, l = .14 + rnd(i + 7) * .3; line(q, [[x, y], [x + (rnd(i + 2) - .4) * .16, y - l]], i % 3 ? 'rgba(70,118,66,.7)' : 'rgba(236,232,150,.8)', .035); if (i % 8 === 0) for (let k = 0; k < 5; k++) disc(q, x + Math.cos(k * 1.26) * .06, y - l + Math.sin(k * 1.26) * .06, .042, .042, ['#f08c9a', '#fffaf0', '#F6C667', '#b48ae0'][i / 8 % 4]); }
  }],
  deepWater: [wide(-1, 11), .6, (q, w) => {
    q.fillStyle = lg(q, 0, 0, 0, 9, '#a6e3dd', '#3f9db4', '#1d5a86', '#143a62'); q.fillRect(-w / 2, -1, w, 11);
    for (let i = 0; i < 9; i++) { const x = (rnd(i + 3) - .5) * w, s = .5 + rnd(i) * 1.1; poly(q, [[x, -1], [x + s, -1], [x + s * 2.4 - 3, 10], [x - 3.6, 10]], 'rgba(235,255,240,.09)'); }
    for (let i = 0; i < 24; i++) { const x = (rnd(i + 60) - .5) * w, h = 1 + rnd(i) * 2.2; line(q, Array.from({ length: 9 }, (_, k) => [x + Math.sin(k * .9 + i) * .16, 9.2 - k * h / 8]), i % 2 ? 'rgba(38,104,96,.8)' : 'rgba(70,150,116,.7)', .13); }
  }],
});
const grassBack = (g, W, t, cam) => { deep(g, cam, .05, () => plate(g, W, 'firstSky')); deep(g, cam, .15, () => { g.translate(t * .15, 0); plate(g, W, 'firstClouds'); }); deep(g, cam, .45, () => plate(g, W, 'meadowFar')); };
const still = (a, b, c) => track(a, b, c || ease);
function soundRings(g, x, y, t, from, to, a, b) { // ağızdan yayılan ses halkaları
  if (t < from || t > to) return;
  lit(g, () => { for (let i = 0; i < 3; i++) { const p = ((t - from) * 1.6 + i / 3) % 1; g.globalAlpha = (1 - p) * .55; g.beginPath(); g.arc(x, y, .5 + p * 4.4, a, b); g.strokeStyle = '#fff0c8'; g.lineWidth = .1; g.stroke(); } g.globalAlpha = 1; });
}
function filmBomb(g, x, y, r, left) { // oyundaki bomba; left: 1 yeni kondu, 0 patlıyor
  disc(g, x, y + r * .95, r * .9, r * .2, 'rgba(30,16,46,.4)'); const s = r * (1 + Math.sin((1 - left) * 30) * .07);
  disc(g, x, y, s * 1.08, s * 1.08, LINE); disc(g, x, y, s, s, '#a83a12'); disc(g, x, y, s * .82, s * .82, '#f5872b'); disc(g, x - s * .2, y - s * .22, s * .38, s * .38, '#ffe3a0');
  g.strokeStyle = '#5fe3d6'; g.lineWidth = r * .18; g.beginPath(); g.arc(x, y, r * 1.35, -1.571, -1.571 + 6.2832 * Math.max(0, left)); g.stroke();
}
function filmBoom(g, x, y, p, R, cols) { // p: 0 patladı, 1 dağıldı
  if (p <= 0 || p >= 1) return;
  const k = 1 - (1 - p) ** 3; halo(g, x, y, R * 2.4, '255,190,90', (1 - p) * 1.3); g.globalAlpha = Math.min(1, (1 - p) * 2.2);
  for (const [s, c, o] of [[1, '#e4572e', 0], [.74, '#ffb84d', .3], [.42, '#fff3cf', .6]]) poly(g, Array.from({ length: 18 }, (_, i) => { const a = i * .349 + o, r = R * s * k * (i % 2 ? .62 : 1); return [x + Math.cos(a) * r, y + Math.sin(a) * r * .9]; }), c);
  for (let i = 0; i < 16; i++) { const a = -rnd(i) * 3.14, v = R * (1 + rnd(i + 5) * 1.7); g.save(); g.translate(x + Math.cos(a) * v * k, y + Math.sin(a) * v * k * 1.1 + p * p * 2.4); g.rotate(p * 9 + i); disc(g, 0, 0, .13, .07, cols[i % cols.length]); g.restore(); }
  g.globalAlpha = 1;
}
function alertMark(g, x, y, s) { disc(g, x, y, .3 * s, .3 * s, LINE); disc(g, x, y, .25 * s, .25 * s, '#ff3d5e'); box(g, x - .045 * s, y - .16 * s, .09 * s, .19 * s, .03 * s, '#fff'); disc(g, x, y + .11 * s, .05 * s, .05 * s, '#fff'); }

/* ---------- 1. bölüm: çayır ve yılanlar ---------- */
function slither(g, x, y, s, t, c, open = 0) { // yerde sola kayan yılan
  g.save(); g.translate(x, y); g.scale(s, s); const P = Array.from({ length: 19 }, (_, i) => [i * .16, -.1 - Math.abs(Math.sin(i * .42 - t * 7)) * .2 * Math.min(1, i / 4)]);
  disc(g, 1.4, .02, 1.6, .1, 'rgba(40,24,50,.3)'); line(g, P, LINE, .3); line(g, P, c, .23); line(g, P.map(([a, b]) => [a, b - .05]), 'rgba(255,246,190,.5)', .06);
  g.translate(-.02, -.16); g.rotate(-open * .12); g.save(); g.rotate(-open * .5); fp(g, 'M.12,.04 C-.1,.05 -.3,.06 -.38,.1 C-.26,.18 -.04,.18 .12,.14Z', c, LINE, .035); g.restore();
  if (open > .1) line(g, [[-.2, .06], [-.5, .1], [-.62, .04]], '#e0405a', .035);
  fp(g, 'M.18,-.14 C0,-.26 -.28,-.2 -.42,-.04 C-.44,.03 -.38,.06 -.3,.06 L.12,.08 C.24,.06 .26,-.08 .18,-.14Z', c, LINE, .035); disc(g, -.08, -.1, .055, .06, '#ffe25a'); disc(g, -.1, -.1, .022, .05, '#1a1220'); line(g, [[-.18, -.13], [0, -.18]], LINE, .035); g.restore();
}
function snakeHead(g, open, t) { // yandan yakın plan, sola bakar
  const sw = Math.sin(t * 2.2) * 5, N = [[118, 170], [136 + sw * .4, 120], [120 + sw, 66], [78 + sw, 26], [24, 0]], P = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20 * 4, k = Math.min(3, Math.floor(u)), f = u - k, a = N[Math.max(0, k - 1)], b = N[k], c = N[k + 1], d = N[Math.min(4, k + 2)], h = j => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3); P.push([h(0), h(1)]); }
  line(g, P, LINE, 66); line(g, P, '#5c8f3e', 59); line(g, P.map(([x, y]) => [x - 16, y + 7]), '#e6dc92', 20); for (let i = 2; i < 19; i += 2) line(g, [[P[i][0] - 25, P[i][1] + 10], [P[i][0] - 8, P[i][1] + 14]], 'rgba(120,96,50,.5)', 2);
  for (let i = 1; i < 19; i += 2) { const [x, y] = P[i]; poly(g, [[x + 4, y - 11], [x + 18, y], [x + 8, y + 11], [x - 5, y]], '#36602e'); poly(g, [[x + 5, y - 5], [x + 12, y], [x + 7, y + 5], [x, y]], '#c9d25a'); }
  if (open > .05) fp(g, `M20,6 L-72,4 L${-70 + open * 14},${16 + open * 40} L10,30Z`, '#5a1220');
  g.save(); g.translate(14, 12); g.rotate(-open * .5); g.translate(-14, -12);
  if (open > .3) { g.save(); g.translate(-30, 10); const f = Math.sin(t * 34) * 3; line(g, [[20, 2], [-30, f], [-62, 6 + f], [-80, -2 + f]], '#e0405a', 4.5); line(g, [[-62, 6 + f], [-80, 13 + f]], '#e0405a', 4); g.restore(); }
  fp(g, 'M22,8 C-20,10 -58,12 -80,14 C-72,30 -30,38 12,32 C32,28 36,14 22,8Z', lg(g, 0, 8, 0, 36, '#e6dc92', '#a8a45a'), LINE, 3); g.restore();
  if (open > .1) for (const [x, l] of [[-70, 24], [-54, 17]]) fp(g, `M${x - 5},4 Q${x + 1},${4 + l * open} ${x - 5},${8 + l * open} Q${x + 8},${4 + l * open * .7} ${x + 7},4Z`, '#fffaf0', LINE, 1.8);
  fp(g, 'M46,-34 C14,-56 -48,-46 -90,-14 C-98,-6 -94,6 -82,8 L-10,12 C24,22 62,16 70,-6 C70,-20 60,-30 46,-34Z', lg(g, 0, -50, 0, 16, '#9cc65a', '#5c8f3e', '#3c6a34'), LINE, 3.2);
  for (let i = 0; i < 12; i++) { const x = 0 + rnd(i) * 54, y = -30 + rnd(i + 8) * 34; fp(g, `M${x - 6},${y} Q${x},${y + 9} ${x + 6},${y}`, null, 'rgba(40,74,34,.5)', 2); }
  disc(g, -76, -12, 3.4, 2.4, '#24402a'); disc(g, -22, -22, 12.5, 11.5, LINE); disc(g, -22, -22, 10.5, 9.8, '#ffe25a'); disc(g, -23, -22, 3 - open * .8, 9, '#140a10'); disc(g, -26, -26, 2, 2, '#fff'); fp(g, 'M-44,-28 C-28,-44 -4,-42 6,-28 C-8,-34 -26,-34 -44,-28Z', '#3c6a34', LINE, 2.4);
}
const SNAKE_SHOTS = [
  (g, W, t) => { // çayıra varır, otların arasında yılanlar
    const cam = { z: 1 + ease(t, 0, 3) * .07, fx: 0, fy: 6, x: mix(-.8, .5, ease(t, 0, 3)) }, x = mix(-8.4, -2.6, ease(t, -.6, 2.5));
    grassBack(g, W, t, cam);
    deep(g, cam, 1, () => { plate(g, W, 'meadowLand'); snake(g, 3.1, 6.75, 1.5, t, '#c98a3c'); snake(g, 5, 7.25, 1.9, t + 1.2, '#7fa84e'); snake(g, 7.2, 6.8, 1.5, t + 2.3, '#5c9a86');
      actorCel(g, 'emrah', x, 7.8, 3.7, emrahCel, { t, flow: -.5, head: -.03, pose: t < 2.45 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, fierce: .3, worry: ease(t, 1.5, 2.3) * .7, lid: 1.1 } }, SUN, 7.8); });
    drift(g, W, t, 14, -2, ['#f08c9a', '#F6C667', '#8fb866']); motes(g, W, t, 18, '255,240,170', 2);
  },
  (g, W, t) => { // yakın plan: tıslar
    const open = still(t, [[2.7, 0], [3.05, 0], [3.25, 1], [4.2, .92]], settle), j = open * Math.sin(t * 60) * .04, cam = { z: 1.04 + ease(t, 2.6, 4.4) * .14, fx: 0, fy: 4, x: j, y: j };
    grassBack(g, W, t, { ...cam, z: 1.5, y: -.4 }); soundRings(g, -2.8, 4.6, t, 3.2, 4.6, 2.3, 4);
    deep(g, cam, 1, () => cel(g, 'yilan', [-4.6, -.4, 14, 11], q => { q.translate(1.4 + open * .2, 4.5); q.rotate(open * .08); q.scale(.05, .05); snakeHead(q, open, t); }, SUN, undefined, .5, 20));
    drift(g, W, t, 8, -4, ['#8fb866', '#F6C667']);
  },
  (g, W, t) => { // yılan atılır, Emrah zıplayıp yolundan çekilir
    const p = (t - 4.55) / 1.1, up = Math.sin(Math.max(0, Math.min(1, (t - 4.75) / .75)) * 3.14), cam = { z: 1.08, fx: 0, fy: 6.5, x: -.2 };
    grassBack(g, W, t, cam);
    deep(g, cam, 1, () => { plate(g, W, 'meadowLand'); actorCel(g, 'emrah', -1.4, 7.8 - up * 2.1, 3.9, emrahCel, { t, flow: -.3 - up * .5, pose: track(t, [[4.4, EM.crouch], [4.75, EM.crouch], [4.95, EM.leap], [5.4, EM.leap], [5.65, EM.stand]], settle), face: { ...CALM, look: t < 5.2 ? 1 : -.8, worry: .8, open: up * .6, lid: 1.25 } }, SUN, 7.8); if (p > 0) slither(g, mix(9, -13, p), 7.85, 1.7, t, '#7fa84e', 1); });
    drift(g, W, t, 16, -7, ['#8fb866', '#F6C667']);
  },
  (g, W, t) => { // çalıyı patlatır, altından kapı çıkar
    const b = t - 7.5, cam = { z: 1.06, fx: 0, fy: 6.5, x: .4 + (b > 0 && b < .4 ? Math.sin(t * 70) * .08 : 0) }, open = ease(b, .15, .7);
    grassBack(g, W, t, cam);
    deep(g, cam, 1, () => { plate(g, W, 'meadowLand');
      if (b < .06) { bush(g, 3.3, 7.6, 1.15, 12, MOSS, '#e4586e'); filmBomb(g, 1.6, 7.45, .34, -b / 1.3); }
      else { g.save(); g.translate(3.3, 7.35); g.scale(open, open); halo(g, 0, 0, 2.2, '95,227,214', .8); disc(g, 0, 0, 1.2, .52, LINE); disc(g, 0, 0, 1.1, .45, '#0d0920'); g.scale(1, .42); g.lineCap = 'round'; g.strokeStyle = '#5fe3d6'; g.lineWidth = .16; for (let i = 0; i < 3; i++) for (const [r, d] of [[.88, 1], [.46, -1]]) { const a = (i * 2.094 + t * 2.5) * d; g.beginPath(); g.arc(0, 0, r, a, a + 1.3); g.stroke(); } g.restore(); }
      actorCel(g, 'emrah', -3, 7.8, 3.9, emrahCel, { t, flow: b > 0 && b < .6 ? -1 : -.3, pose: track(t, [[6.2, EM.stand], [7.3, EM.crouch], [7.9, EM.crouch], [8.3, EM.cheer]], settle), face: b < .5 ? { ...CALM, look: 1, worry: .5, lid: .9 } : { ...CALM, look: 1, smile: 1, open: .5, joy: .6 } }, SUN, 7.8);
      filmBoom(g, 2.6, 7, b / .9, 1.9, ['#2F7F73', '#8fb07a', '#e4586e']); });
    motes(g, W, t, 18, '255,240,170', 2);
  },
];

/* ---------- 3. bölüm: nehir ve balıklar ---------- */
function fishHead(g, open, t) { // yandan yakın plan, sola bakar
  g.save(); g.translate(150, 40); g.rotate(Math.sin(t * 5) * .12); fp(g, 'M0,-10 C24,20 60,30 84,20 C66,48 20,54 -14,26Z', '#3f6288', LINE, 3); g.restore();
  if (open > .04) fp(g, `M40,2 L-72,-2 L${-74 + open * 26},${14 + open * 62} L40,40Z`, '#5a1220');
  const tooth = (x, y, s) => fp(g, `M${x - 6},${y} L${x},${y + s} L${x + 6},${y}Z`, '#fffaf0', LINE, 1.6);
  g.save(); g.translate(46, 18); g.rotate(-open * .5); g.translate(-46, -18); for (let i = 0; i < 6; i++) tooth(-62 + i * 16, 17, -15); fp(g, 'M46,14 L-74,14 C-70,50 -10,84 190,92 L190,14Z', lg(g, 0, 14, 0, 90, '#dfe9ee', '#9fb8c8', '#6a88a4'), LINE, 3); g.restore();
  for (let i = 0; i < 6; i++) tooth(-64 + i * 16, 1 + i, 17);
  fp(g, 'M46,10 L-78,3 C-86,-10 -52,-52 10,-74 C60,-92 130,-92 190,-74 L190,60 C120,60 70,40 46,10Z', lg(g, 0, -90, 0, 50, '#3f6288', '#5a7ea8', '#8fb0c8'), LINE, 3.2);
  fp(g, 'M60,-84 C78,-122 120,-132 160,-126 C146,-112 142,-98 146,-84Z', '#3f6288', LINE, 3); for (let i = 0; i < 3; i++) fp(g, `M${96 + i * 13},-40 Q${76 + i * 13},-4 ${98 + i * 13},34`, null, 'rgba(36,52,84,.65)', 3);
  for (let i = 0; i < 18; i++) disc(g, 40 + rnd(i) * 130, -70 + rnd(i + 4) * 40, 3 + rnd(i + 2) * 3, 2.6, 'rgba(36,58,94,.4)');
  disc(g, 14, -34, 15, 14.5, LINE); disc(g, 14, -34, 12.6, 12.2, '#ffe25a'); disc(g, 10, -33, 5.4 - open * 1.8, 6.4, '#140a10'); disc(g, 6, -38, 2.4, 2.4, '#fff'); fp(g, 'M-10,-42 C4,-58 30,-56 38,-42 C22,-48 6,-48 -10,-42Z', '#2f4c72', LINE, 2.6); disc(g, -58, -12, 3, 2, '#24344e');
}
function fin(g, x, y, s) { fp(g, `M${x - .3 * s},${y} Q${x},${y - .5 * s} ${x + .34 * s},${y - .46 * s} Q${x + .16 * s},${y - .2 * s} ${x + .28 * s},${y}Z`, '#3f6288', LINE, .04); line(g, [[x - .5 * s, y + .02], [x + .7 * s, y + .02]], '#eafffb', .04); }
function ripple(g, x, y, t) { g.strokeStyle = '#eafffb'; g.lineWidth = .06; for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; g.globalAlpha = (1 - p) * .8; g.beginPath(); g.ellipse(x, y, 1.1 + p * 1.7, .16 + p * .24, 0, 0, 6.2832); g.stroke(); } g.globalAlpha = 1; }
const FISH_SHOTS = [
  (g, W, t) => { // yüzerek açılır, çevrede yüzgeçler
    const cam = { z: 1.04 + ease(t, 0, 3) * .06, fx: 0, fy: 6, x: mix(-.6, .4, ease(t, 0, 3)) }, x = mix(-7.6, -2.2, ease(t, -.5, 2.6)), a = t * 5;
    riverBack(g, W, t, cam);
    deep(g, cam, 1, () => {
      actorCel(g, 'emrah', x, 9.5 + Math.sin(a) * .12, 5, emrahCel, { t, flow: -.4, head: Math.sin(a) * .04, pose: { ...YEARN, rh: [60 + Math.cos(a) * 24, -120 - Math.sin(a) * 34], lh: [-50 - Math.cos(a) * 16, -110 + Math.sin(a) * 26] }, face: { ...CALM, look: 1, fierce: .3, open: .2, worry: ease(t, 1.5, 2.3) * .7, lid: 1.1 } }, SUN);
      const q = (t - 1) / 1.1; if (q > 0 && q < 1) leapFish(g, 5 - q * 1.7, 7.4 - Math.sin(q * 3.14) * 1.6, .9, -Math.cos(q * 3.14) * .8, '#f0a050', 0);
      plate(g, W, 'riverNear'); ripple(g, x, 7.25, t); waterBurst(g, 5, 7.15, (t - 1) / .6, .6); waterBurst(g, 3.3, 7.15, (t - 2.1) / .6, .6); for (let i = 0; i < 3; i++) fin(g, 7.6 - t * .8 + i * 1.5 - 2, 7.7 + (i % 2) * .22, 1.2);
    }); motes(g, W, t, 14, '255,226,170', 1.6);
  },
  (g, W, t) => { // su altında yakın plan: ağzını açar
    const open = still(t, [[2.7, 0], [3.1, 0], [3.4, 1], [4.3, .95]], settle), cam = { z: 1.04 + ease(t, 2.6, 4.4) * .16, fx: 0, fy: 4, x: 0 };
    deep(g, cam, .3, () => plate(g, W, 'deepWater'));
    deep(g, cam, 1, () => cel(g, 'balik', [-4.6, -1.2, 15, 11], q => { q.translate(1.2 + Math.sin(t * 2) * .1, 4.95 + Math.sin(t * 2.6) * .12); q.scale(.044, .044); fishHead(q, open, t); }, SUN, undefined, .5, 20));
    for (let i = 0; i < 18; i++) { const p = (t * .35 + rnd(i)) % 1, x = (rnd(i + 9) - .5) * W * .9 - (i % 3 ? 0 : 1), r = .06 + rnd(i + 3) * .14; g.globalAlpha = .7 * (1 - p); disc(g, x + Math.sin(t * 3 + i) * .12, 8.6 - p * 8, r, r, 'rgba(234,255,251,.55)'); disc(g, x - r * .3 + Math.sin(t * 3 + i) * .12, 8.6 - p * 8 - r * .3, r * .3, r * .3, '#fff'); } g.globalAlpha = 1;
  },
  (g, W, t) => { // büyük balık atlar, Emrah dalıp yolundan çekilir
    const q = (t - 4.6) / 1.15, duck = ease(t, 4.75, 5.05) * (1 - ease(t, 5.6, 5.95)), cam = { z: 1.05, fx: 0, fy: 6, x: 0 };
    riverBack(g, W, t, cam);
    deep(g, cam, 1, () => {
      actorCel(g, 'emrah', -1, 9.6 + duck * 2.1 + Math.sin(t * 5) * .08, 5, emrahCel, { t, flow: -.3, pose: YEARN, face: { ...CALM, look: t < 5.2 ? 1 : -.8, worry: 1, open: .6, lid: 1.3 } }, SUN);
      if (q > 0 && q < 1) leapFish(g, mix(6, -6.4, q), 7.7 - Math.sin(q * 3.14) * 4.3, 2.6, -Math.cos(q * 3.14) * .7, '#5a7ea8', 1);
      plate(g, W, 'riverNear'); ripple(g, -1, 7.25, t); waterBurst(g, 5.8, 7.15, q / .7, 1.1); waterBurst(g, -6.2, 7.15, (t - 5.72) / .9, 1.2);
    });
  },
  (g, W, t) => { // kum adacığında güvende
    const cam = { z: 1.04 + ease(t, 6, 9) * .06, fx: 0, fy: 6, x: 0 }, br = .5 + .5 * Math.sin(t * 6);
    riverBack(g, W, t, cam);
    deep(g, cam, 1, () => { plate(g, W, 'riverNear');
      for (let i = 0; i < 2; i++) { const a = t * .7 + i * 3.14; if (Math.sin(a) < 0) fin(g, Math.cos(a) * 4.6, 7.25 + Math.sin(a) * .3, .9); }
      g.globalAlpha = .7; disc(g, 0, 7.5, 3 + Math.sin(t * 2) * .08, .62, '#eafffb'); g.globalAlpha = 1; disc(g, 0, 7.44, 2.85, .54, LINE); disc(g, 0, 7.42, 2.8, .5, '#c9a468'); disc(g, 0, 7.34, 2.66, .44, '#f0d79c'); for (let i = 0; i < 26; i++) disc(g, (rnd(i) - .5) * 4.4, 7.18 + rnd(i + 8) * .36, .035, .025, i % 2 ? '#c9a468' : '#fff4cf');
      for (let k = 0; k < 4; k++) line(g, [[1.9 + k * .1, 7.4], [1.85 + k * .17 + Math.sin(t * 2) * .04, 6.5 - (k % 2) * .25]], '#4f7a5c', .06);
      actorCel(g, 'emrah', -.2, 7.4, 4, emrahCel, { t, flow: -.3, head: -.05, pose: track(t, [[6, PANT(br)], [7.2, PANT(br)], [7.8, EM.open]], settle), face: t < 7.3 ? { ...CALM, look: 1, open: .5 + br * .3, worry: .5 } : { ...CALM, look: 1, smile: 1, joy: .5, open: .2 } }, SUN, 7.4);
      for (let i = 0; i < 2; i++) { const a = t * .7 + i * 3.14; if (Math.sin(a) >= 0) fin(g, Math.cos(a) * 4.6, 7.6 + Math.sin(a) * .35, 1.2); }
      const q = ((t - 6.6) % 2.4) / 1.1; if (q > 0 && q < 1) leapFish(g, 6.4 - q * 1.8, 7.5 - Math.sin(q * 3.14) * 1.5, .9, -Math.cos(q * 3.14) * .8, '#d8606a', 1);
    }); motes(g, W, t, 14, '255,226,170', 1.6);
  },
];

/* ---------- 4. bölüm: köprü ve ayılar ---------- */
const BEAR_AT = 5.2; // köprü tahtasının üstü
function filmBear(g, key, x, S, opts) { cel(g, key, [x - S * .8, BEAR_AT - S * 1.12, S * 1.6, S * 1.24], q => { q.translate(x, BEAR_AT); q.scale(S, S); q.translate(-.5, -.95); bearArt(q, opts); }, SUN); }
const bridge = (g, W, t, cam, draw) => { riverBack(g, W, t, cam); deep(g, cam, 1, () => { plate(g, W, 'riverDeck'); draw(); plate(g, W, 'riverNear'); }); motes(g, W, t, 14, '255,226,170', 1.6); };
const BEAR_SHOTS = [
  (g, W, t) => { // köprüye çıkar, karşıda dayı ayı
    const x = mix(-8.4, -2.8, ease(t, -.6, 2.5));
    bridge(g, W, t, { z: 1 + ease(t, 0, 3) * .08, fx: 0, fy: 5, x: mix(-.7, .4, ease(t, 0, 3)) }, () => { filmBear(g, 'dayi', 3.4, 3.7, { t, step: Math.sin(t * 3), dayi: true }); actorCel(g, 'emrah', x, BEAR_AT, 2.9, emrahCel, { t, flow: -.5, pose: t < 2.45 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, up: .4, worry: ease(t, 1.2, 2) * .9, lid: 1.2 } }, SUN, BEAR_AT); });
  },
  (g, W, t) => { // selam verir, dayı sakin kalır
    const hi = settle(t, 2.8, 3.2), nod = Math.sin(Math.max(0, Math.min(1, (t - 3.6) / .8)) * 6.28) * .04;
    bridge(g, W, t, { z: 1.24, fx: 0, fy: 4.4, x: .2, y: -.35 }, () => { filmBear(g, 'dayi', 2.1, 3.6 * (1 + nod), { t, step: Math.sin(t * 2) * .4, dayi: true }); actorCel(g, 'emrah', -1.5, BEAR_AT, 2.8, emrahCel, { t, flow: -.2, head: -.06, pose: blend(EM.stand, { ...EM.cheer, rh: [54 + Math.sin(t * 9) * 8, -190] }, Math.min(1, hi)), face: { ...CALM, look: 1, up: .5, smile: .9, open: .3 } }, SUN, BEAR_AT);
      g.save(); g.translate(-2.75, 2.75); g.scale(1.25, 1.25); balloon(g, TXT.uncle, ease(t, 3, 3.25)); g.restore(); });
  },
  (g, W, t) => { // yanında bomba patlayınca kızar
    const b = t - 5.5, mad = b > .25, jolt = b > 0 && b < .9 ? Math.sin(t * 65) * .06 : 0;
    bridge(g, W, t, { z: 1.12, fx: 0, fy: 4.6, x: .3 + jolt, y: jolt }, () => { filmBear(g, 'dayi', 2.5, 3.9, { t, step: mad ? Math.sin(t * 12) : 0, mad, roar: mad, dayi: true }); actorCel(g, 'emrah', mix(-3, -4.1, ease(b, .3, .8)), BEAR_AT, 2.9, emrahCel, { t, flow: b > 0 ? -.8 : -.2, head: mad ? .1 : 0, pose: track(t, [[4.4, EM.stand], [5.55, EM.stand], [5.8, EM.fall]], settle), face: { ...CALM, look: 1, up: .4, worry: mad ? 1 : .2, open: mad ? .8 : 0, lid: mad ? 1.35 : 1 } }, SUN, BEAR_AT); if (b < 0) filmBomb(g, .3, 4.86, .3, -b / 1.2); filmBoom(g, .3, 4.7, b / .8, 1.5, ['#c9945e', '#8a5a34', '#F6C667']); if (mad) alertMark(g, 2.5, .95, 1.3); });
    soundRings(g, 1.6, 3.2, t, 5.8, 7, 2.4, 3.9);
  },
  (g, W, t) => { // genç ayı kükrer, atılır; Emrah üstünden atlar. Sonunda yeniden kükreyen ayı uzakta kalır
    const p = (t - 8.1) / .95, up = Math.sin(Math.max(0, Math.min(1, (t - 8.2) / .75)) * 3.14), roar = t > 7.1 && t < 8.1, x = p < 0 ? 3.4 + (roar ? Math.sin(t * 50) * .04 : 0) : mix(3.4, -14, p);
    bridge(g, W, t, { z: .93, fx: 0, fy: 5, x: 0 }, () => { if (p < 1) filmBear(g, 'genc', x, 2, { t, step: Math.sin(t * (p > 0 ? 24 : 8)), mad: t > 7, roar }); else filmBear(g, 'dayi2', 4.4, 3.3, { t, step: Math.sin(t * 3), dayi: true }); if (roar) alertMark(g, 3.4, 2.6, 1.3);
      actorCel(g, 'emrah', -1.6, BEAR_AT - up * 1.7, 2.6, emrahCel, { t, flow: -.3 - up * .5, pose: track(t, [[6.8, EM.stand], [7.8, EM.crouch], [8.2, EM.crouch], [8.4, EM.leap], [8.8, EM.leap], [9.1, EM.stand]], settle), face: { ...CALM, look: p < .5 ? 1 : p < 1.6 ? -.8 : .9, worry: p > 1 ? .1 : .8, smile: p > 1 ? .8 : 0, open: up * .6, lid: 1.15 } }, SUN, BEAR_AT); });
    soundRings(g, 2.6, 3.9, t, 7.15, 8.1, 2.4, 3.9);
  },
];
const SKY = ['firstSky', 'firstClouds'], cineSnakes = film('cayir', 9, [2.6, 4.4, 6.2], [.22, .14, .18], SNAKE_SHOTS, [...SKY, 'meadowFar', 'meadowLand']);
const cineFish = film('nehir', 9, [2.6, 4.4, 6.1], [.22, .14, .18], FISH_SHOTS, [...SKY, 'riverFar', 'riverNear', 'deepWater']);
const cineBears = film('kopru', 9.6, [2.6, 4.6, 7], [.2, .16, .16], BEAR_SHOTS, [...SKY, 'riverFar', 'riverDeck', 'riverNear']);
function songTale(root, marks) { // varış ezgisi, gerilim, rahatlama; marks: filmin kendi sesleri
  const n = [], c = [[0, 7, 12, 15], [-2, 5, 10, 14]];
  c.forEach((k, b) => { for (let i = 0; i < 6; i++) n.push([b * 1.3 + i * .21, root + k[[0, 1, 2, 3, 2, 1][i]], .3, 'pluck', .15]); n.push([b * 1.3, root + k[0] - 12, 1.2, 'bass', .22]); });
  for (let i = 0; i < 12; i++) n.push([2.7 + i * .29, root - (i % 2 ? 6 : 7), .27, 'bass', .24], [2.7 + i * .29, 0, .14, 'drum', i % 2 ? .2 : .38]);
  [5, 8, 11].forEach(m => n.push([3.1, root + m, 2.7, 'pad', .07]));
  [[0, 7, 12, 16], [-4, 3, 8, 12], [0, 7, 12, 16]].forEach((k, b) => { const t = 6.3 + b * 1.25; for (let i = 0; i < 6; i++) n.push([t + i * .2, root + k[[0, 1, 2, 3, 2, 1][i]], .4, 'pluck', .14]); n.push([t, root + k[0] - 12, 1.2, 'bass', .2]); k.slice(1).forEach(m => n.push([t, root + m, 1.3, 'pad', .045])); });
  return [...n, ...marks];
}
Object.assign(STAGE_FILMS, {
  stage1: { dur: Infinity, end: 9, song: () => songTale(45, [[3.15, 5200, 1.2, 'breath', .5], [4.6, 4200, .5, 'breath', .3], [7.5, 0, .6, 'drum', .9], [7.5, 700, .7, 'breath', .5]]), draw: cineSnakes, at: [0, 2.6, 6.2] },
  stage3: { dur: Infinity, end: 9, song: () => songTale(43, [[1, 1300, .4, 'breath', .2], [3.3, 260, .9, 'roar', .35], [4.6, 1500, .6, 'breath', .4], [5.72, 1200, .8, 'breath', .45]]), draw: cineFish, at: [0, 2.6, 6.1] },
  stage4: { dur: Infinity, end: 9.6, song: () => songTale(47, [[3, 66, .16, 'pluck', .2], [3.2, 71, .3, 'pluck', .2], [5.5, 0, .5, 'drum', .9], [5.5, 700, .6, 'breath', .45], [5.8, 360, 1.1, 'roar', .5], [7.1, 620, .9, 'roar', .35]]), draw: cineBears, at: [0, 2.6, 7] },
});

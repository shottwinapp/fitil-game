'use strict';
/* Yol haritası: solda soluk soluğa Emrah, sağda ejderhanın şatosu, arada 10 bölüm.
   Yerleşim 19,5 birim genişliğe göre; dar ekranda yatayda sıkışır, şato küçülür. */
const FORK = 'fork'; // nehir kıyısı: oyuncu burada yüzmeyi (3) veya köprüyü (4) seçer
const trip = { from: 0, to: 1, via: 4 }; // Emrah hangi bölümden hangisine yürüyor; 0 yolculuğun başı, via nehri nereden geçtiği
const TRIP_READY = 10.4, STEP_READY = 3.2; // hareketin bittiği an
const mapX = (W, x) => x * W / 19.5, keepK = W => Math.min(1, W / 19.5);
const KEEP = [6.7, 7.4]; // şatonun taban ortası
const inKeep = (W, x, y) => [mapX(W, KEEP[0]) + (x - KEEP[0]) * keepK(W), KEEP[1] + (y - KEEP[1]) * keepK(W)];
const BANK = [-4.72, 7.5];
const STOPS = [[-9.2, 7.55], [-7.4, 7.05], [-5.1, 5.1], [-2.85, 7.05], [-2, 6.4], [.45, 5.95], [2.95, 6.95], [5.28, 6.8], [8.12, 5.65], [5.28, 4.5], [6.05, 3.62]];
const stopAt = (W, i) => i < 7 ? [mapX(W, STOPS[i][0]), STOPS[i][1]] : inKeep(W, ...STOPS[i]);
const spot = i => i === FORK ? 3 : i === 3 ? 4 : i; // bölümün yol üstündeki sırası: 0, 1, 2, kıyı, 3 ya da 4, 5...
// Nehirde ayrılan iki yol: 3 suyun içinden, 4 köprünün üstünden; karşı kıyıda birleşir
const SPLIT = { 3: [[BANK, [-4.15, 7.2], STOPS[3]], [STOPS[3], [-1.7, 7.12], [-.98, 6.98], [-.72, 6.45], STOPS[5]]], 4: [[BANK, [-4.72, 7], [-4.3, 6.6], [-3.4, 6.44], STOPS[4]], [STOPS[4], [-1.2, 6.58], [-.72, 6.4], STOPS[5]]] };
function curve(P, n) { // noktalardan geçen eğri, eşit aralıklı n nokta
  const Q = [], L = [0];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k <= 16; k++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], t = k / 16; Q.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  return Array.from({ length: n }, (_, k) => { const s = k / n * L[L.length - 1]; let i = 1; while (L[i] < s) i++; const p = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mix(Q[i - 1][0], Q[i][0], p), mix(Q[i - 1][1], Q[i][1], p)]; });
}
const roads = new Map();
function road(W, via = trip.via) { // duraklardan geçen yumuşak yol: her aralıkta 24 nokta
  const id = W + ':' + via;
  if (!roads.has(id)) {
    const S = STOPS.map((_, i) => i === 3 ? [mapX(W, BANK[0]), BANK[1]] : stopAt(W, i === 4 ? via : i)), P = [];
    for (let i = 0; i < 10; i++) for (let k = 0; k < 24; k++) {
      const a = S[Math.max(0, i - 1)], b = S[i], c = S[i + 1], d = S[Math.min(10, i + 2)], t = k / 24, f = j => i > 6 ? mix(b[j], c[j], t) : .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      P.push([f(0), f(1)]);
    }
    SPLIT[via].forEach((way, k) => P.splice(72 + k * 24, 24, ...curve(way.map(([x, y]) => [mapX(W, x), y]), 24)));
    if (roads.size > 3) roads.clear();
    roads.set(id, [...P, S[10]]);
  }
  return roads.get(id);
}
const onRoad = (W, s) => { const P = road(W), k = Math.max(0, Math.min(240, s * 24)), i = Math.min(239, Math.floor(k)); return [mix(P[i][0], P[i + 1][0], k - i), mix(P[i][1], P[i + 1][1], k - i)]; };

Object.assign(PLATES, {
  mapSky: [wide(-1, 11), .5, (q, w) => {
    skyWash(q, w, ['#6c77b0', '#c08fae', '#f0b093', '#fbd9a0', '#fff0cc'], ['255,226,180', '236,160,150', '150,130,190', '255,206,150']);
    disc(q, -7.4, 3.9, 8, 6, rg(q, -7.4, 3.9, 8, 'rgba(255,246,214,.9)', 'rgba(255,214,130,.4)', 'rgba(255,220,150,0)')); disc(q, -7.4, 3.9, .8, .8, '#fffdf2');
    q.fillStyle = lg(q, -1, 0, w / 2, 0, 'rgba(58,32,86,0)', 'rgba(58,32,86,.5)', 'rgba(38,20,62,.86)'); q.fillRect(-w / 2, -1, w, 11); // şatonun üstü karanlık
  }],
  mapClouds: [wide(0, 6), .8, (q, w, W) => {
    const c = ['#fff6e2', '#f2b9a2', '#a9789e'], d = ['#8d6a9a', '#54396e', '#2c1d48'];
    cumulus(q, mapX(W, -10.5), 2.3, 1.1, 4, c); cumulus(q, mapX(W, -3.6), 2.2, 1, 30, c, .9); cumulus(q, mapX(W, .8), 2.9, .8, 55, c, .8);
    cumulus(q, mapX(W, 4.2), 1.6, 1, 80, d); cumulus(q, mapX(W, 9.6), 1.9, 1.3, 101, d); cumulus(q, mapX(W, 7), 1.1, .9, 131, d, .8);
  }],
  mapHills: [wide(3, 5), .6, (q, w) => { washRidge(q, w, 5.3, 1.1, 1.3, '226,170,150', '140,104,150', '250,206,166'); washRidge(q, w, 5.9, .6, 4.4, '176,160,130', '104,96,130', '226,186,150'); }],
  mapLand: [wide(3, 7.5), 1.5, (q, w, W) => {
    const X = x => mapX(W, x), L = -w / 2, R = w / 2;
    // Kayalık tepe, arkada
    for (const [x, y, s, k] of [[-6.15, 6.2, 1.5, 1], [-4.35, 6.3, 1.2, 2], [-5.15, 6, 1.9, 3]]) {
      const a = X(x);
      fp(q, `M${a - s * 1.1},${y + .5} L${a - s * .7},${y - s * .5} L${a - s * .45},${y - s * .42} L${a - s * .12},${y - s} L${a + s * .2},${y - s * .82} L${a + s * .42},${y - s * .4} L${a + s * .75},${y - s * .3} L${a + s * 1.15},${y + .5}Z`, lg(q, a - s, y - s, a + s, y, '#e8c0a2', '#a57f92', '#5e4672'), INK, .05);
      for (let i = 0; i < 9; i++) line(q, [[a + (rnd(i + k) - .6) * s, y - s * .5 + rnd(i + 9 * k) * s * .7], [a + (rnd(i + k) - .6) * s + .16, y - s * .5 + rnd(i + 9 * k) * s * .7 + .26]], 'rgba(70,44,92,.35)', .035);
    }
    // Zemin
    fp(q, `M${L},6.35 C${X(-9)},5.95 ${X(-7.6)},6.15 ${X(-6.4)},6.1 C${X(-5.4)},5.65 ${X(-4.4)},5.75 ${X(-3.6)},6.1 C${X(-1)},6.25 ${X(0)},5.75 ${X(2)},6 C${X(4)},6.2 ${X(6)},6.4 ${R},6.3 L${R},10.5 L${L},10.5Z`, lg(q, X(-9), 0, X(9), 0, '#c9cf86', '#b8ad86', '#8fb07a', '#5f8a6c', '#55607c'));
    for (let i = 0; i < 70; i++) bloom(q, (rnd(i + 3) - .5) * w, 6.6 + rnd(i + 70) * 3.4, .5 + rnd(i) * .9, ['255,240,180', '90,120,90', '200,170,120', '60,60,100'][i % 4], .08);
    // Açık arazi: otlar ve çiçekler
    for (let i = 0; i < 230; i++) { const x = mix(L, X(-6.3), rnd(i)), y = 6.35 + rnd(i + 40) * 3.6, l = .1 + rnd(i + 7) * .22; line(q, [[x, y], [x + (rnd(i + 2) - .3) * .1, y - l]], i % 3 ? 'rgba(98,120,66,.75)' : 'rgba(236,222,140,.85)', .03); if (i % 9 === 0) disc(q, x, y - l, .05, .05, ['#f08c9a', '#fffaf0', '#F6C667'][i % 3]); }
    // Kayalık bölge: iri taşlar
    for (let i = 0; i < 17; i++) { const x = X(mix(-6.3, -4.2, rnd(i + 11))), y = 6.4 + rnd(i + 21) * 2.6, s = .14 + rnd(i) * .24; fp(q, `M${x - s},${y} L${x - s * .7},${y - s * .8} L${x + s * .1},${y - s * 1.15} L${x + s * .8},${y - s * .6} L${x + s},${y}Z`, lg(q, x - s, y - s, x + s, y, '#efd0b2', '#a88594', '#6a5078'), INK, .035); }
    // Nehir ve gölet
    fp(q, `M${X(-3.4)},6.02 C${X(-3.3)},6.2 ${X(-4.35)},6.3 ${X(-4.1)},7 C${X(-3.95)},7.7 ${X(-4.2)},8.4 ${X(-4.6)},10.5 L${X(-.7)},10.5 C${X(-1.1)},8.6 ${X(-1.15)},7.9 ${X(-1.35)},7.1 C${X(-1.5)},6.35 ${X(-2.5)},6.3 ${X(-2.8)},6.02Z`, lg(q, 0, 6, 0, 9, '#d9efe8', '#6fb6c4', '#2f7396', '#234a78'), '#f6e6c0', .1);
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = X(-2.7) + s * X(1.45 + rnd(i) * .15), y = 6.8 + rnd(i + 4) * 1.5; for (let k = 0; k < 3; k++) line(q, [[x + k * .07, y], [x + k * .1 - .04, y - .32 - rnd(i + k) * .2]], '#4f7a5c', .035); disc(q, x + .1, y - .42, .035, .1, '#8a5a48'); }
    // Orman
    for (let i = 0; i < 34; i++) { const p = i / 34, x = X(mix(-.65, 1.75, rnd(i + 60))), y = 6.02 + p * .5, h = 1.05 + rnd(i + 5) * .75; if (i % 4) pine(q, x, y, h, ['#3f6b5e', '#2f5554', '#568068'][i % 3]); else cypress(q, x, y, h, i * 9); }
    for (let i = 0; i < 9; i++) { const x = X([-.5, -.2, 1.45, 1.75, 1.6, -.35, 1.2, 0, .8][i]), y = [7.3, 8.6, 7.4, 8.5, 9.2, 9.4, 9.3, 9.8, 9.7][i]; pine(q, x, y, 1.1 + rnd(i) * .5, i % 2 ? '#2f5554' : '#3f6b5e'); }
    // Şatonun bahçesi: çitler, güller, taş yol
    for (let i = 0; i < 5; i++) { const x = X(2.1 + i * .5); fp(q, `M${x - .17},6.42 L${x + .17},6.42 L${x + .12},6.62 L${x - .12},6.62Z`, '#a5607a', INK, .03); disc(q, x, 6.22, .23, .23, '#3f6f5a'); disc(q, x - .06, 6.15, .12, .11, '#79a67c'); }
    for (let i = 0; i < 9; i++) bush(q, X(1.95 + i * .3), 8.3 + (i % 2) * .16, .26, i * 7, MOSS, i % 2 ? '#e4586e' : '#f5b0b8');
    for (let i = 0; i < 22; i++) { const x = X(mix(2, 4.4, rnd(i))), y = 7.05 + rnd(i + 5) * .5; disc(q, x, y, .13, .05, 'rgba(240,220,206,.5)'); }
  }],
  mapKeep: [W => [mapX(W, KEEP[0]) - 3.6, .4, 7.2, 8], 1.5, (q, w, W) => {
    q.translate(mapX(W, KEEP[0]), KEEP[1]); q.scale(keepK(W), keepK(W)); q.translate(-KEEP[0], -KEEP[1]);
    keep(q);
  }],
});

/* ---------- Yol üstündekiler ---------- */
function snake(g, x, y, s, t, c) { // dikilip salınan, Emrah'a (sola) bakan yılan
  g.save(); g.translate(x, y); g.scale(-s, s);
  const P = [], sw = k => Math.sin(t * 3 - k * 3) * .16 * k;
  for (let i = 0; i <= 8; i++) P.push([.5 - i * .075 + Math.sin(i * 1.4) * .03, .02 - Math.abs(Math.sin(i * .9)) * .07]);
  for (let i = 1; i <= 8; i++) P.push([-.1 + sw(i / 8) + Math.sin(i * .7) * .1, -i * .11]);
  line(g, P, LINE, .19); line(g, P, c, .13); line(g, P, 'rgba(255,246,190,.45)', .04);
  const [hx, hy] = P[P.length - 1]; g.translate(hx, hy); g.rotate(sw(1) * .8);
  fp(g, 'M-.1,.06 C-.15,-.1 -.02,-.17 .1,-.13 C.2,-.1 .27,-.05 .26,.0 C.2,.07 .02,.1 -.1,.06Z', c, LINE, .03); disc(g, .09, -.06, .035, .04, '#fff8d8'); disc(g, .1, -.06, .016, .032, '#1a1220');
  if (Math.sin(t * 5 + x) > .1) line(g, [[.26, 0], [.36, .01], [.42, -.03]], '#e0405a', .022);
  g.restore();
}
function fish(g, x, y, s, a, c, big) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  fp(g, 'M-.42,0 L-.72,-.2 L-.64,0 L-.72,.2Z', c, LINE, .035);
  fp(g, big ? 'M-.46,0 C-.3,-.3 .2,-.36 .5,-.12 L.3,.02 L.48,.14 C.2,.32 -.3,.26 -.46,0Z' : 'M-.46,0 C-.2,-.24 .2,-.24 .46,0 C.2,.24 -.2,.24 -.46,0Z', lg(g, 0, -.3, 0, .3, c, '#fff4dc'), LINE, .035);
  if (big) for (let i = 0; i < 3; i++) { poly(g, [[.46 - i * .06, -.1 + i * .035], [.42 - i * .06, -.02 + i * .02], [.37 - i * .06, -.07 + i * .035]], '#fff'); }
  disc(g, .18, -.1, .055, .055, '#fff'); disc(g, .2, -.1, .028, .03, '#1a1220'); g.restore();
}
function trooper(g, x, y, s, t, knight, flip = 1) { // muhafız: mızrak; şövalye: haçlı kalkan ve sorguç
  g.save(); g.translate(x, y - Math.abs(Math.sin(t * 3 + x)) * .025); g.scale(s * flip, s);
  const m = knight ? ['#eef2fa', '#8a96b8'] : ['#c9b48e', '#7a5c5c'];
  if (!knight) { line(g, [[.3, 0], [.3, -1.2]], LINE, .06); line(g, [[.3, 0], [.3, -1.15]], '#8a5a3c', .035); poly(g, [[.23, -1.12], [.3, -1.36], [.37, -1.12]], '#eef2fa'); }
  for (const k of [-.11, .11]) box(g, k - .08, -.28, .16, .28, .04, knight ? '#8a96b8' : '#4a3a5e');
  fp(g, 'M-.24,-.22 L-.2,-.72 L.2,-.72 L.24,-.22Z', knight ? '#c23a48' : '#5a6a9e', LINE, .035);
  if (knight) { box(g, -.035, -.66, .07, .38, .01, '#fff'); box(g, -.14, -.55, .28, .07, .01, '#fff'); }
  fp(g, 'M-.19,-.7 L-.2,-.94 Q0,-1.16 .2,-.94 L.19,-.7Z', lg(g, -.2, 0, .2, 0, ...m), LINE, .035); box(g, -.05, -.9, .23, .055, .02, '#1a1220');
  if (knight) { fp(g, 'M0,-1.04 C-.06,-1.3 -.3,-1.26 -.34,-1.02 C-.2,-1.14 -.1,-1.1 0,-1.04Z', '#d8424e', LINE, .025); fp(g, 'M.12,-.62 L.44,-.62 L.44,-.38 Q.4,-.2 .28,-.14 Q.16,-.2 .12,-.38Z', '#c23a48', LINE, .035); box(g, .255, -.58, .05, .38, .01, '#fff'); box(g, .16, -.47, .24, .05, .01, '#fff'); }
  g.restore();
}
function dwellers(g, W, t) {
  const X = x => mapX(W, x), k = keepK(W), S = (x, y) => inKeep(W, x, y);
  snake(g, X(-6.9), 6.5, .7, t, '#7fa84e'); snake(g, X(-6.25), 7.25, .9, t + 1.3, '#c98a3c'); snake(g, X(-5.85), 8.05, .8, t + 2.1, '#5c9a86');
  small(g, X(-5.55) + Math.cos(t * .9) * .8, 4.35 + Math.sin(t * 1.8) * .22, 1.05, eagle, { t }); small(g, X(-4.1) + Math.cos(t * .8 + 2) * .6, 4.9 + Math.sin(t * 1.5 + 1) * .2, .75, eagle, { t: t + 1 });
  // Büyük balık küçük balığın peşinde, sudan sıçrayarak
  const jump = (q, h, w) => [X(-2.75 + q * 1.35), 7.6 - Math.sin(q * 3.14) * h, Math.cos(q * 3.14) * -w];
  g.save(); g.beginPath(); g.rect(-W, 0, W * 2, 7.6); g.clip();
  for (const [off, s, h, c, big] of [[.17, .34, .6, '#f0a050', 0], [0, .72, .5, '#5a7ea8', 1]]) { const q = (t * .42 + off) % 1.35; if (q < 1) { const [x, y, a] = jump(q, h, .8); fish(g, x, y, s, a, c, big); } } g.restore();
  for (let i = 0; i < 7; i++) { const p = (t * .25 + rnd(i)) % 1, x = X(-3.7 + rnd(i + 3) * 1.8); g.globalAlpha = Math.sin(p * 3.14) * .7; line(g, [[x, 6.75 + i * .2], [x + .35, 6.75 + i * .2]], '#f2fbf6', .035); } g.globalAlpha = 1;
  // Nehrin üstündeki köprü; başını tutan ayı yoldan sonra çizilir
  { const a = X(-4.25), b = X(-1.15), arc = p => [mix(a, b, p), 6.62 - Math.sin(p * 3.14) * .2], P = Array.from({ length: 13 }, (_, i) => arc(i / 12)); line(g, P, LINE, .26); line(g, P, '#b98350', .19); for (const [x, y] of P) line(g, [[x, y - .09], [x, y + .09]], '#6b4226', .025);
    const R = P.map(([x, y]) => [x, y - .16]); line(g, R, LINE, .07); line(g, R, '#d9b27a', .04); for (let i = 0; i < 13; i += 3) line(g, [P[i], R[i]], LINE, .05); }
  small(g, X(-.25), 6.95, .95, lion, { t }); small(g, X(1.25), 6.85, .8, lion, { t: t + 1.4 });
  small(g, X(2.15), 7.35, .85, wolf, { t }); small(g, X(3.6), 7.3, .95, wolf, { t: t + .8, angry: true }); small(g, X(4.15), 7.95, .65, wolf, { t: t + 1.9 });
  for (const [x, f] of [[6.1, 0], [6.9, 0], [7.7, 0], [5.4, 1], [6.2, 1], [7, 1]]) { const [a, b] = S(x, 7.18 - f * 1.15); trooper(g, a, b, .56 * k, t + x, f, f ? 1 : -1); }
  for (const x of [6.2, 7.1, 7.95]) { const [a, b] = S(x, 4.92 - Math.abs(Math.sin(t * 2 + x)) * .08); small(g, a, b, .72 * k, drakeSprite, { t: t + x, dx: -1, tone: 'ember', size: 1 }); }
}
function stopMark(g, x, y, n, a, state, t) { // state: 0 ileride, 1 sıradaki, 2 geçildi
  if (a <= 0) return;
  const s = Math.max(0, a) * (state === 1 ? 1.12 + Math.sin(t * 5) * .06 : 1);
  if (state === 1) halo(g, x, y, .9, '255,214,120', .8);
  g.save(); g.translate(x, y); g.scale(s, s); disc(g, 0, .05, .31, .29, 'rgba(30,16,46,.45)'); disc(g, 0, 0, .3, .3, LINE); disc(g, 0, 0, .265, .265, ['#8a7aa8', '#F6C667', '#4fa88a'][state]); disc(g, 0, 0, .2, .2, state === 1 ? '#fff1d6' : 'rgba(255,250,240,.88)');
  g.scale(.01, .01); g.font = '800 30px ui-rounded, system-ui, "Segoe UI", Roboto, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#3b2450'; g.fillText(state === 2 ? '✓' : n, 0, 10.5); g.restore();
}
function stopName(g, x, y, text, wide, a, hot, k = 1, side = 0) { // side: -1 sol kenarı, 1 sağ kenarı x'te durur
  if (a <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, a); g.translate(x, y); g.scale(.01 * k, .01 * k); g.font = '700 26px ui-rounded, system-ui, "Segoe UI", Roboto, sans-serif'; g.textAlign = 'center';
  const rows = ['']; for (const word of text.split(' ')) { const last = rows[rows.length - 1], more = last ? last + ' ' + word : word; if (last && g.measureText(more).width > wide * 100) rows.push(word); else rows[rows.length - 1] = more; }
  const w = Math.max(...rows.map(r => g.measureText(r).width)) + 22, h = rows.length * 29 + 9;
  g.translate(-side * w / 2, 0);
  box(g, -w / 2, 0, w, h, 12, hot ? '#F6C667' : 'rgba(43,28,66,.84)'); g.fillStyle = hot ? '#3b2450' : '#fff4dc'; rows.forEach((r, i) => g.fillText(r, 0, 27 + i * 29)); g.restore();
}

const PANT = b => ({ lb: 1, rb: -1, hip: [-9, 13 - b * 3], lean: .36 - b * .06, lh: [-14, -66], rh: [27, -68], lf: [-24, -8], rf: [22, -8] });
const YEARN = { lb: 1, rb: .6, hip: [2, 0], lean: .12, lh: [-44, -92], rh: [76, -146], lf: [-24, -8], rf: [24, -8] };
function mapShot(g, W, t) {
  const first = !trip.from, X = x => mapX(W, x), far = first ? ease(t, 7.6, 9) : 1, tower = inKeep(W, 7.05, 3.1);
  // Kamera: önce Emrah, sonra yol boyunca şatoya, sonunda bütün harita
  const walk = first ? ease(t, 9, TRIP_READY) : ease(t, .7, STEP_READY - .2), at = mix(spot(trip.from), spot(trip.to), walk), pan = first ? ease(t, 2.5, 6) : 1;
  const near = onRoad(W, pan * 10), cam = { z: mix(mix(2.5, 1.9, ease(t, 2.5, 4)), 1, far), fx: 0, fy: 4.6, x: 0, y: 0 };
  const half = W / 2 / cam.z, edge = W / 2 + 1.2 - half, px = Math.max(-edge, Math.min(edge, mix(near[0] + 1.3 * (1 - pan), tower[0] - .3, pan ** 4))), py = mix(6.6, 2.35, ease(pan, .5, 1));
  cam.x = px * (1 - far); cam.y = (py - 4.6) * (1 - far);
  const seen = first ? Math.max(ease(t, 2.4, 6) * 10.6, far * 11) : 11; // yolun açılan kısmı
  deep(g, cam, .05, () => plate(g, W, 'mapSky')); deep(g, cam, .15, () => { g.translate(Math.sin(t * .1) * .5, 0); plate(g, W, 'mapClouds'); }); deep(g, cam, .55, () => plate(g, W, 'mapHills'));
  const flash = Math.max(0, Math.sin(t * 1.3) * Math.sin(t * 7.1) - .82) * 4; if (flash > 0) halo(g, W * .4, 2, 6, '190,180,255', flash);
  deep(g, cam, 1, () => {
    plate(g, W, 'mapLand');
    const kz = keepK(W), q = cam.z > 1.4 ? 2.2 : 1, crisp = (x, y, draw) => { g.save(); g.translate(x, y); g.scale(1 / q, 1 / q); draw(); g.restore(); }; // yakın planda oyuncular net boyanır
    const D = inKeep(W, 7.15, 1.95 + Math.sin(t * 2.4) * .16), roar = Math.max(0, Math.sin((t - 5.7) * 1.5)) * (first && t > 5.7 && t < 7.8 ? 1 : .25);
    plate(g, W, 'mapKeep');
    // Ejderha kulenin tepesinde kanat çırpar
    crisp(...D, () => drakeCel(g, 'mapDrake' + q, 0, 0, 2.9 * kz * q, { t, speed: 5.5, open: .1 + roar * .8 }, DUSK, 1, Math.sin(t * 2.4) * .04));
    const P = inKeep(W, 7.05, 3.86);
    crisp(...P, () => actorCel(g, 'mapPinar' + q, 0, 0, 1.0 * kz * q, pinarCel, { t, pose: { ...PI.wave, rh: [50 + Math.sin(t * 9) * 8, -166] }, flow: -.25, head: -.08, face: { ...CALM, worry: .9, open: .55, lid: 1.2, look: -1 } }, DUSK));
    { const [a, b] = inKeep(W, 6.64, 3.86); for (let i = 0; i < 5; i++) line(g, [[a + i * .205 * kz, b], [a + i * .205 * kz, b - (i % 4 ? .92 : .7) * kz]], 'rgba(52,34,74,.85)', .03); }
    dwellers(g, W, t);
    // Kesik çizgili yol; geçilen kısmı altın rengi
    const dashes = (R, from, to, gold) => { for (let i = from; i < to; i += 6) { if (i / 24 > seen) break; const a = R[i], b = R[i + 3]; line(g, [a, b], 'rgba(43,28,66,.7)', .15); line(g, [a, b], i / 24 < gold ? '#F6C667' : R === swim && i >= 72 && i < 108 ? '#a8f0ff' : '#fff4dc', .085); } }, swim = road(W, 3); // yüzülen yol su mavisi
    dashes(road(W, 7 - trip.via), 72, 120, 0); // nehrin seçilmeyen yolu
    dashes(road(W), 0, 240, at);
    small(g, X(-3), 6.5, .95, bearArt, { t, step: Math.sin(t * 3), dayi: true });
    const names = TXT.stages, on = i => walk > .97 && (i === trip.to || trip.to === FORK && (i === 3 || i === 4));
    for (let i = 1; i < 11; i++) {
      const [x, y] = stopAt(W, i), n = spot(i), a = seen >= n ? Math.min(1, (seen - n) * 3) : 0, pop = a * (1 + Math.sin(a * 3.14) * .3), hot = on(i), done = n <= at - .3 && (n !== 4 || i === trip.via);
      stopMark(g, x, y, i, pop * kz, hot ? 1 : done ? 2 : 0, t);
    }
    // Emrah
    const [ex, ey] = onRoad(W, at), going = walk > .02 && walk < .98, br = .5 + .5 * Math.sin(t * 8), up = first ? ease(t, 1.7, 2.3) * (1 - ease(t, 8.6, 9)) : 0, tired = 1 - up, H = mix(1.65, .82 * kz, ease(at, 6.2, 7)), ph = t * 9;
    const side = going || trip.to === FORK && walk > .5 ? 0 : (trip.to === 4 ? .75 : -.78) * walk; // varınca işaretin solunda durur
    crisp(ex + side, ey + .2, () => actorCel(g, 'mapEmrah' + q, 0, 0, H * q, emrahCel, {
      t, flow: going ? -.7 : -.35 + Math.sin(t * 1.4) * .08, head: going ? 0 : mix(-.34 + br * .07, -.1, up), pose: going ? stride(ph, 26, 15, .16) : blend(PANT(br), YEARN, up),
      face: { ...CALM, look: 1, up: .35, worry: mix(.75, .4, up), fierce: up * .4, open: going ? .3 : mix(.55 + br * .45, .4, up), blush: .8, lid: mix(.85, 1.12, up) },
    }, SUN, .02));
    if (!going && tired > .3) { // soluk buharı ve ter
      const f = H / 1.65, hx = ex + side + .52 * f, hy = ey - 1.0 * f;
      for (let i = 0; i < 3; i++) { const p = (t * 1.27 + i / 3) % 1; g.globalAlpha = (1 - p) * .55; disc(g, hx + (.12 + p * .5) * f, hy - p * .14 * f, (.05 + p * .1) * f, (.04 + p * .08) * f, '#fffaf0'); }
      for (let i = 0; i < 2; i++) { const p = (t * .9 + i * .5) % 1; g.globalAlpha = 1 - p; disc(g, hx - (.66 + i * .1) * f, hy - .32 * f + p * p * .5, .028 * f, .045 * f, '#a8e4f4'); } g.globalAlpha = 1;
    }
    for (let i = 1; i < 11; i++) {
      const [x, y] = stopAt(W, i), a = (seen - spot(i)) * 3, hot = on(i);
      const name = (sx, sy, wide, side) => stopName(g, sx, sy, names[i - 1], wide, a, hot, kz, side);
      if (i === 4) name(X(-2.35), 5.24, 9, 0); // ayının ve köprünün üstünde
      else if (i < 7) name(x, y + [0, .36, .36, .36, 0, 1.09, .5][i] * (i === 5 ? 1 : kz), 2.2, 0); // 5: aslanların altında
      else if (i < 10) name(...inKeep(W, i === 8 ? 8.5 : 4.9, STOPS[i][1] + .36), 9, i === 8 ? 1 : -1); // duvara dayalı
      else if (trip.to === 10) name(...inKeep(W, 5.45, 2.36), 9, 0); // Emrah 10'a gelince ona yer açılır
      else name(x - .36 * kz, y - .19 * kz, 9, 1);
    }
    motes(g, W, t, 18, '255,236,180', 1.4);
  });
}
const cineMap = film('harita', 1e9, [], [], [mapShot], ['mapSky', 'mapClouds', 'mapHills', 'mapLand', 'mapKeep']);
const mapReadyAt = () => trip.from ? STEP_READY : TRIP_READY;
const mapLine = t => trip.to === FORK && canCross(t) ? '' : t < mapReadyAt() ? TXT.road : `${fill(TXT.stage, trip.to)}: ${TXT.stages[trip.to - 1]}`;

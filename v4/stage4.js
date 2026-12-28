'use strict';
/* 4. bölüm, Köprüyü geçene kadar ayıya dayı de: tahta köprü, sakinken dokunmayan dayı ayı ve genç ayılar */

/* ---------- Köprü; 1 birim bir kare ---------- */
function bridgeGround(g) {
  g.fillStyle = lg(g, 0, 0, COLS, 0, '#3f9db0', '#2f83a6', '#3a93ad'); g.fillRect(0, 0, COLS, ROWS);
  for (const y of [0, ROWS - 1]) for (let i = 0; i < 40; i++) { const x = rnd(i + y) * COLS, b = y + .1 + rnd(i + y + 60) * .8, w = .2 + rnd(i) * .4; line(g, [[x, b], [x + w / 2, b - .05], [x + w, b]], 'rgba(225,255,250,.35)', .035); }
  g.fillStyle = 'rgba(14,40,70,.4)'; g.fillRect(0, ROWS - 1, COLS, .35); // köprünün suya düşen gölgesi
  for (let x = 1; x < COLS - 1; x += .5) { // enine tahtalar
    const s = Math.round(x * 2), top = .9 - rnd(s) * .08, h = ROWS - 1.8 + rnd(s + 40) * .12;
    box(g, x + .015, top, .47, h, .05, '#6b4226'); box(g, x + .035, top + .02, .43, h - .05, .04, ['#b98350', '#c48f5a', '#ad7746', '#bd8a57'][s % 4]);
    for (let i = 0; i < 9; i++) { const y = top + .3 + rnd(s * 9 + i) * (h - .8), a = x + .1 + rnd(s + i) * .28; line(g, [[a, y], [a + .02, y + .3 + rnd(i + s) * .4]], i % 2 ? 'rgba(92,54,30,.3)' : 'rgba(240,206,150,.35)', .022); }
    for (const y of [1.12, ROWS - 1.14]) disc(g, x + .25, y, .035, .035, '#4a2e1c');
  }
  for (let i = 0; i < 26; i++) { const x = rnd(i) * COLS, y = 1 + rnd(i + 50) * (ROWS - 2), r = .7 + rnd(i + 90) * 1.3, c = i % 2 ? '255,226,160' : '70,36,40'; disc(g, x, y, r, r * .7, rg(g, x, y, r, `rgba(${c},.16)`, `rgba(${c},0)`)); }
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (isWall(x, y)) pierAt(g, x, y, x * 13 + y * 7);
  // İki uçta kıyı
  for (const x of [0, COLS - 1]) for (let y = 0; y < ROWS; y++) { const s = x * 5 + y * 9; box(g, x - .02, y - .02, 1.04, 1.04, .1, '#5f9f57'); disc(g, x + .5, y + .5, .5, .4, s % 2 ? '#6fae60' : '#569350'); if (rnd(s) > .5) rockAt(g, x, y, s); else reeds(g, x + .2, y + .9, s); }
  // Halat korkuluk
  for (const y of [.72, ROWS - .72]) {
    for (let x = 1; x < COLS - 1; x += 2) { const P = Array.from({ length: 9 }, (_, i) => [x + i * .25, y - .1 + Math.sin(i / 8 * 3.14) * .13]); line(g, P, '#5a3a20', .12); line(g, P, '#d9b27a', .07); }
    for (let x = 1; x < COLS; x += 2) { box(g, x - .14, y - .3, .28, .5, .07, '#4a2e1c'); box(g, x - .1, y - .27, .2, .42, .05, '#8a5a34'); disc(g, x, y - .22, .1, .06, '#d09a62'); }
  }
}
function pierAt(g, x, y, s) { // kırılmayan taş ayak, üstünde fener
  box(g, x + .06, y + .14, .9, .84, .12, 'rgba(50,26,24,.35)'); box(g, x + .05, y + .05, .9, .86, .12, '#4b4463'); box(g, x + .09, y + .56, .82, .31, .08, '#6d6584'); box(g, x + .09, y + .08, .82, .56, .1, '#a9a1b6'); box(g, x + .14, y + .12, .72, .42, .08, '#c4bccc');
  line(g, [[x + .5, y + .6], [x + .5, y + .84]], '#4b4463', .035); line(g, [[x + .12, y + .72], [x + .88, y + .72]], '#4b4463', .03);
  if (s % 3 === 0) { disc(g, x + .5, y + .33, .17, .15, '#5a3a20'); disc(g, x + .5, y + .32, .12, .11, '#ffd45e'); disc(g, x + .5, y + .31, .06, .055, '#fff6d0'); }
  else for (let i = 0; i < 4; i++) disc(g, x + .2 + rnd(s + i) * .6, y + .5 + rnd(s + i + 9) * .12, .09, .04, '#6f9a4c');
}
function bridgeBox(g, s) { // kırılabilenler: fıçı, sandık, arı kovanı
  disc(g, .5, .86, .4, .1, 'rgba(50,26,24,.4)');
  if (s === 0) {
    box(g, .13, .1, .74, .8, .22, '#4a2a16'); box(g, .17, .14, .66, .72, .19, '#a8642c'); for (const x of [.3, .5, .7]) line(g, [[x, .2], [x, .8]], '#7c4620', .03); box(g, .22, .18, .14, .62, .06, '#c98444');
    for (const y of [.24, .66]) box(g, .14, y, .72, .1, .03, '#5a6078'); disc(g, .5, .15, .31, .09, '#7c4620'); disc(g, .5, .14, .26, .065, '#c98444');
  } else if (s === 1) {
    box(g, .1, .12, .8, .78, .06, '#4a2a16'); box(g, .14, .16, .72, .7, .04, '#c08a4a'); line(g, [[.2, .22], [.8, .8]], '#8a5a2c', .1); line(g, [[.8, .22], [.2, .8]], '#8a5a2c', .1);
    for (const [a, b, w, h] of [[.12, .14, .76, .11], [.12, .77, .76, .11], [.12, .14, .11, .74], [.77, .14, .11, .74]]) box(g, a, b, w, h, .03, '#dba55e'); for (const x of [.175, .825]) for (const y of [.195, .825]) disc(g, x, y, .025, .025, '#4a2a16');
  } else {
    for (const [y, r] of [[.76, .34], [.6, .37], [.43, .33], [.28, .24], [.16, .13]]) { disc(g, .5, y, r + .035, .125, '#7a4a12'); disc(g, .5, y, r, .095, '#eeb23c'); disc(g, .43, y - .02, r * .6, .035, '#ffd878'); }
    disc(g, .5, .67, .1, .1, '#3a2210'); poly(g, [[.62, .5], [.72, .5], [.7, .74], [.66, .8], [.63, .7]], '#ffc31e');
    for (const [x, y] of [[.14, .3], [.86, .22], [.82, .56]]) { disc(g, x, y - .03, .045, .03, 'rgba(255,255,255,.85)'); disc(g, x, y, .04, .03, '#ffc31e'); line(g, [[x, y - .025], [x, y + .025]], '#2a1605', .018); }
  }
}
function bridgeLive(g) { // iki yanda akan nehir
  for (let i = 0; i < 18; i++) {
    const p = (clock * .16 + rnd(i)) % 1, x = 1 + p * (COLS - 2.6), y = i % 2 ? .12 + rnd(i + 5) * .2 : ROWS - .3 + rnd(i + 5) * .2;
    g.globalAlpha = Math.sin(p * 3.14) * .7; line(g, [[x, y], [x + .16, y - .04], [x + .34, y], [x + .5, y - .04]], '#eafffb', .035);
  }
  g.globalAlpha = 1;
}
LANDS.bridge = { ground: bridgeGround, back: lakeBack, bush: bridgeBox, live: bridgeLive, glow: '255,232,180,.3', dust: '#c98a3c' };

/* ---------- Ayılar ---------- */
const BEAR_NEAR = 3.4, BEAR_MAD = 6.5; // topun kızdırdığı uzaklık, kızgınlık süresi
const bearHits = (b, x, y) => b.mad > 0 && Math.hypot(b.x - x, b.y - y) < .66; // sakin dayı dokunmaz
const cubHits = (b, x, y) => Math.hypot(b.x - x, b.y - y) < .56;
function growl(vol, dur, low = 1) { tone(150 * low, 62 * low, dur, 'sawtooth', vol); tone(98 * low, 48 * low, dur, 'square', vol * .5, .03); hissSound(vol * .5, dur, 0); }
function provoke(x, y) { // yanında top patlayan dayı kızar
  for (const b of foes) if (b.type === 'bear' && Math.hypot(b.x - x, b.y - y) < BEAR_NEAR) {
    if (!(b.mad > 0)) { b.hiss = FOES.bear.hiss; growl(.3, .9); }
    b.mad = BEAR_MAD;
  }
}
function wayTo(b, free, px = Math.round(player.x), py = Math.round(player.y)) { // Emrah'a (ya da px,py'ye) giden en kısa yolun ilk adımı
  const from = new Map([[key(px, py), null]]), q = [[px, py]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of DIRS) {
      const a = x + dx, c = y + dy, k = key(a, c);
      if (a === b.fx && c === b.fy) return [-dx, -dy];
      if (!from.has(k) && free(a, c)) { from.set(k, 1); q.push([a, c]); }
    }
  }
  return null;
}
function stepBear(b, kind, dt, free) { // true: bu adımı ayı kendisi yönetti
  if (b.hiss > 0) {
    if ((b.hiss -= dt) > 0) return true;
    if (b.type === 'cub') { b.dash = kind.leap; b.angry = true; }
  }
  if (b.type === 'bear') {
    b.angry = b.mad > 0;
    const way = b.angry && player.safe <= 0 && (Math.round(player.x) !== b.fx || Math.round(player.y) !== b.fy) && wayTo(b, free);
    if (!way || !free(b.fx + way[0], b.fy + way[1])) return false;
    [b.dx, b.dy] = way; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy;
    return true;
  }
  if (b.angry) {
    if (b.dash > 0 && free(b.fx + b.dx, b.fy + b.dy)) { b.dash--; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy; return true; }
    b.angry = false; b.rest = kind.rest;
  }
  if (b.rest > 0 || player.safe > 0) return false;
  const aim = sight(b);
  if (!aim || Math.hypot(player.x - b.x, player.y - b.y) > kind.sees || !free(b.fx + aim[0], b.fy + aim[1])) return false;
  [b.dx, b.dy] = aim; b.hiss = kind.hiss; growl(.14, .45, 1.9);
  return true;
}
let dayi = 0; // "Dayı!" balonunun kalan süresi
function bearStep(dt) {
  dayi = Math.max(0, dayi - dt);
  for (const b of foes) if (b.type === 'bear') {
    if (!(b.hiss > 0)) b.mad = Math.max(0, (b.mad || 0) - dt);
    b.greet = Math.max(0, (b.greet || 0) - dt);
    if (b.mad > 0 || b.greet > 0 || Math.hypot(b.x - player.x, b.y - player.y) > 2.2) continue;
    b.greet = 5; dayi = 1.8; tone(330, 300, .16, 'triangle', .1); tone(300, 392, .22, 'triangle', .1, .2); // tatlı dil
  }
}

function bearArt(g, { t, step, mad, roar, dayi }) { // 1x1 kutuda, önden
  const [edge, fur, hi, snout] = dayi ? ['#2e1a14', '#7a4a2c', '#a06a40', '#e2b98a'] : ['#3a2114', '#a8683a', '#cf9058', '#f0d0a0'], w = step * .05, up = roar ? .07 : 0;
  disc(g, .5, .95, .34, .06, 'rgba(40,20,20,.4)');
  for (const s of [-1, 1]) { disc(g, .5 + s * .17, .87 + s * w, .125, .1, edge); disc(g, .5 + s * .17, .86 + s * w, .095, .075, fur); }
  disc(g, .5, .67 - up, .34, .27, edge); disc(g, .5, .67 - up, .305, .235, fur); disc(g, .5, .72 - up, .19, .17, hi);
  for (const s of [-1, 1]) { // kollar; kükrerken havada
    const x = .5 + s * (roar ? .38 : .32), y = roar ? .36 + Math.sin(t * 24 + s) * .03 : .68 - s * w;
    line(g, [[.5 + s * .24, .58 - up], [x, y]], edge, .19); line(g, [[.5 + s * .24, .58 - up], [x, y]], fur, .125);
    if (mad) for (const k of [-.05, 0, .05]) line(g, [[x + k, y + (roar ? -.07 : .07)], [x + k * 1.3, y + (roar ? -.14 : .13)]], '#fff6e0', .025);
  }
  const y = .36 - up;
  for (const s of [-1, 1]) { disc(g, .5 + s * .2, y - .17, .095, .09, edge); disc(g, .5 + s * .2, y - .17, .065, .06, fur); disc(g, .5 + s * .2, y - .16, .035, .032, snout); }
  disc(g, .5, y, .285, .245, edge); disc(g, .5, y, .25, .21, fur); disc(g, .5, y + .085, .15, .115, snout);
  if (mad) { disc(g, .5, y + .13, .085, roar ? .075 : .045, '#5a1220'); for (const s of [-1, 1]) poly(g, [[.5 + s * .06, y + .085], [.5 + s * .025, y + .09], [.5 + s * .045, y + .135]], '#fff'); }
  else line(g, [[.43, y + .13], [.5, y + .155], [.57, y + .13]], edge, .025);
  disc(g, .5, y + .035, .055, .038, '#1d1014');
  for (const s of [-1, 1]) {
    disc(g, .5 + s * .1, y - .045, .038, .042, mad ? '#ffdf4a' : '#fffbe8'); disc(g, .5 + s * .1, y - .04, .02, .028, '#150f1e');
    line(g, mad ? [[.5 + s * .045, y - .065], [.5 + s * .16, y - .125]] : [[.5 + s * .06, y - .11], [.5 + s * .15, y - .1]], edge, .032);
  }
  if (!dayi) return;
  for (const s of [-1, 1]) poly(g, [[.5, y + .07], [.5 + s * .1, y + .065], [.5 + s * .19, y + .02], [.5 + s * .13, y + .115], [.5, y + .105]], '#2a1812'); // pala bıyık
  disc(g, .5, y - .165, .25, .085, '#1f2436'); disc(g, .5, y - .2, .21, .1, '#4a5578'); disc(g, .46, y - .225, .12, .04, '#6b789e'); disc(g, .5, y - .125, .16, .035, '#2b3350'); // kasket
}
function drawBear(g, b) {
  const roar = b.hiss > 0, mad = b.mad > 0, s = 1.45;
  if (b.safe > 0 && Math.floor(clock * 12) % 2) g.globalAlpha = .45;
  g.save(); g.translate(.5 + (roar ? Math.sin(clock * 50) * .03 : 0), .96); g.scale(s, s); g.translate(-.5, -.95); bearArt(g, { t: clock, step: Math.sin(clock * (mad ? 15 : 6)), mad, roar, dayi: true }); g.restore();
  g.globalAlpha = 1;
  for (let i = 0; i < b.hp; i++) disc(g, .5 + (i - (b.hp - 1) / 2) * .2, -.56, .07, .07, '#ff5f80');
  if (mad) { g.save(); g.translate(.42, -.42); warnMark(g); g.restore(); }
}
function drawCub(g, b) {
  g.save(); if (b.hiss > 0) g.translate(Math.sin(clock * 50) * .025, 0);
  bearArt(g, { t: clock, step: Math.sin(clock * (b.angry ? 18 : 8) + b.hue), mad: b.angry || b.hiss > 0, roar: b.hiss > 0 }); g.restore();
  if (b.hiss > 0) warnMark(g);
}
function sayDayi(g) { g.save(); g.translate(.5, -.42); balloon(g, TXT.uncle, dayi * 3); g.restore(); }
function balloon(g, text, a) { // Emrah'ın konuşma balonu, ucu (0,0) yakınında
  if (a <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, a); g.scale(.01, .01); g.font = '800 34px ui-rounded, system-ui, "Segoe UI", Roboto, sans-serif'; g.textAlign = 'center';
  const w = g.measureText(text).width + 30; box(g, -w / 2 - 4, -36, w + 8, 56, 22, '#2a1605'); poly(g, [[-13, 16], [13, 16], [0, 38]], '#2a1605'); box(g, -w / 2, -32, w, 48, 19, '#fffaf0'); poly(g, [[-9, 14], [9, 14], [0, 31]], '#fffaf0');
  g.fillStyle = '#2a1605'; g.fillText(text, 0, 5); g.restore();
}

/* ---------- Köprüyü geçemeyince: Emrah suya düşer ---------- */
Object.assign(PLATES, {
  riverFar: [wide(2, 7), .8, (q, w) => {
    washRidge(q, w, 5.2, 1.5, 5.3, '214,160,150', '110,92,144', '250,210,170', .3);
    for (let i = 0; i < 46; i++) { const x = (rnd(i + 12) - .5) * w; pine(q, x, 5.95 + rnd(i) * .3, 1 + rnd(i + 7) * 1.1, ['#4c7a68', '#3a615c', '#628c6c'][i % 3]); }
    q.fillStyle = lg(q, 0, 5.8, 0, 9, '#cfe8dc', '#6fb6c4', '#2f7396'); q.fillRect(-w / 2, 6.1, w, 3);
    for (let i = 0; i < 60; i++) { const x = (rnd(i) - .5) * w, y = 6.25 + rnd(i + 30) * 1.6; line(q, [[x, y], [x + .3 + rnd(i) * .6, y]], 'rgba(240,255,250,.45)', .03); }
  }],
  riverDeck: [wide(3.4, 3.6), 1.3, (q, w) => { // yandan tahta köprü
    for (let x = -12; x <= 12; x += 3) { box(q, x - .28, 5.5, .56, 1.5, .06, LINE); box(q, x - .23, 5.5, .46, 1.45, .05, '#9a90aa'); line(q, [[x - .2, 6.1], [x + .2, 6.1]], LINE, .03); }
    for (let i = 0; i < 60; i++) { const x = -15 + i * .5; box(q, x, 5.12, .48, .42, .05, LINE); box(q, x + .03, 5.15, .42, .34, .04, ['#b98350', '#c9945e', '#ad7746'][i % 3]); }
    for (let x = -13.5; x <= 13.5; x += 3) { box(q, x - .13, 3.75, .26, 1.5, .06, LINE); box(q, x - .09, 3.79, .18, 1.42, .05, '#8a5a34'); }
    for (let x = -13.5; x < 13.5; x += 3) { const P = Array.from({ length: 11 }, (_, i) => [x + i * .3, 4 + Math.sin(i / 10 * 3.14) * .28]); line(q, P, LINE, .14); line(q, P, '#d9b27a', .08); }
  }],
  riverNear: [wide(6.4, 5), 1, (q, w) => {
    const P = Array.from({ length: 81 }, (_, i) => [(i / 80 - .5) * w, 6.95 + Math.sin(i * .9) * .07]);
    poly(q, [...P, [w / 2, 11.4], [-w / 2, 11.4]], lg(q, 0, 6.8, 0, 9.5, '#7cc4cf', '#3a86a6', '#1f4c78')); line(q, P, '#eafffb', .07);
    for (let i = 0; i < 70; i++) { const x = (rnd(i + 3) - .5) * w, y = 7.2 + rnd(i + 50) * 2; line(q, [[x, y], [x + .2, y - .05], [x + .5 + rnd(i) * .5, y]], 'rgba(234,255,251,.4)', .035); }
  }],
});
const riverBack = (g, W, t, cam) => { deep(g, cam, .05, () => plate(g, W, 'firstSky')); deep(g, cam, .15, () => { g.translate(t * .15, 0); plate(g, W, 'firstClouds'); }); deep(g, cam, .5, () => plate(g, W, 'riverFar')); };
function leapFish(g, x, y, s, a, c, big) { g.save(); g.translate(x, y); g.scale(-1, 1); fish(g, 0, 0, s, a, c, big); g.restore(); } // sola sıçrayan balık
function waterBurst(g, x, y, p, s = 1) { // p: 0 değdi, 1 dindi
  if (p <= 0 || p >= 1) return;
  g.globalAlpha = Math.min(1, (1 - p) * 2);
  for (let i = 0; i < 22; i++) { const a = (i / 21 - .5) * 2.4, v = (1.9 + rnd(i) * 2.2) * s, dx = Math.sin(a) * v * p * 1.3, dy = -Math.cos(a) * v * p * 2.2 + 5 * s * p * p; disc(g, x + dx, y + dy, (.07 + rnd(i + 9) * .13) * s, (.09 + rnd(i + 9) * .15) * s, i % 3 ? '#eafffb' : '#9fdbe6'); }
  for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y + .1, (.5 + p * 2.4 + i * .4) * s, (.1 + p * .32 + i * .05) * s, 0, 0, 6.2832); g.strokeStyle = '#eafffb'; g.lineWidth = .05; g.stroke(); }
  g.globalAlpha = 1;
}
const FALL_SHOTS = [
  (g, W, t) => { // ayı kükrer, Emrah köprüden uçar
    const roar = t > .55, push = ease(t, 1.05, 1.35), p = Math.max(0, (t - 1.3) / 1.1), jolt = roar && t < 1.7 ? Math.sin(t * 60) * .04 : 0;
    const cam = { z: 1.06, fx: 0, fy: 5, x: mix(.4, -.7, ease(t, 1.2, 2.3)) + jolt, y: jolt * .6 };
    riverBack(g, W, t, cam);
    deep(g, cam, 1, () => {
      const x = mix(.1, -3.6, Math.min(1, p)), y = 5.2 - Math.sin(Math.min(1, p) * 3.14) * 1.7 + Math.min(1.25, p) ** 2 * 3.4, H = 2.9, bx = mix(2.9, 1.3, push) - .8 * Math.sin(push * 3.14) * .2, S = 3.9;
      const man = () => { g.save(); g.translate(x, y - H * .5); g.rotate(-Math.min(1.1, p) * 1.9); actorCel(g, 'emrah', 0, H * .5, H, emrahCel, { t, flow: -.6 - p * .3, head: p ? .2 : -.12, pose: p ? YEARN : EM.stand, face: { ...CALM, look: 1, up: .5, worry: 1, open: roar ? .8 : .1, lid: 1.3 } }, SUN); g.restore(); };
      plate(g, W, 'riverDeck');
      cel(g, 'ayi', [bx - S * .75, 5.2 - S * 1.1, S * 1.5, S * 1.2], q => { q.translate(bx, 5.2); q.scale(S, S); q.translate(-.5, -.95); bearArt(q, { t, step: Math.sin(t * 9), mad: roar, roar: roar && t < 2.4, dayi: true }); }, SUN);
      if (p < 1.3) man();
      for (let i = 0; i < 7; i++) if (p > 0 && p < 1.3) { const q = p * 1.1; g.save(); g.translate(-.6 - i * .25 - q * (1 + rnd(i)), 5.1 - Math.sin(q * 2.4) * (1 + rnd(i + 4) * 1.4) + q * q * 2.4); g.rotate(q * 7 + i); box(g, -.22, -.07, .44, .14, .03, LINE); box(g, -.19, -.045, .38, .09, .02, '#c9945e'); g.restore(); }
      plate(g, W, 'riverNear');
      waterBurst(g, -3.7, 7.1, (t - 2.42) / 1, 1.1);
    });
    motes(g, W, t, 14, '255,226,170', 1.6);
  },
  (g, W, t) => { // suda: başını çıkarır, balıklar çevresini sarar
    const u = t - 3, cam = { z: 1.05 + ease(t, 3, 6.4) * .08, fx: 0, fy: 6, x: -.2 }, up = ease(t, 3.05, 3.7), bob = Math.sin(t * 3) * .1;
    riverBack(g, W, t, { ...cam, z: 1.35, y: -.5 });
    deep(g, cam, 1, () => {
      actorCel(g, 'emrah', -2.1, mix(13.4, 9.7, up) + bob, 6, emrahCel, { t, flow: -.2, head: Math.sin(t * 2.4) * .06, pose: YEARN, face: { ...CALM, look: 1, up: .05, worry: .9, open: .45 + Math.sin(t * 6) * .15, lid: 1.2, blush: .5 } }, SUN);
      const jumps = [[.9, 3.6, 1.25, '#5a7ea8', 1, 2.5], [1.5, 1.7, .7, '#f0a050', 0, 1.7], [2.1, 6.2, .9, '#d8606a', 1, 2]];
      for (const [at, x, s, c, big, h] of jumps) { const q = (u - at) / 1.15; if (q > 0 && q < 1) leapFish(g, x - q * 1.9 + .9, 7.5 - Math.sin(q * 3.14) * h, s, -Math.cos(q * 3.14) * .8, c, big); }
      plate(g, W, 'riverNear');
      g.strokeStyle = '#eafffb'; g.lineWidth = .06; for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; g.globalAlpha = (1 - p) * .8; g.beginPath(); g.ellipse(-2.1, 7.25, 1.1 + p * 1.7, .16 + p * .24, 0, 0, 6.2832); g.stroke(); } g.globalAlpha = 1;
      waterBurst(g, -2.1, 7.1, (t - 3.1) / 1, 1.3);
      for (const [at, x, s] of jumps) for (const k of [0, 1]) waterBurst(g, x + (k ? -1 : .9), 7.15, (u - at - k * 1.15) / .7, s * .55);
      for (let i = 0; i < 3; i++) { const x = 6.8 - ((t * .9 + i * 2.3) % 6.6), y = 7.75 + i * .28; fp(g, `M${x - .3},${y} Q${x},${y - .5} ${x + .34},${y - .46} Q${x + .16},${y - .2} ${x + .28},${y}Z`, '#3f6288', LINE, .04); line(g, [[x - .5, y + .02], [x + .7, y + .02]], '#eafffb', .04); }
    });
    motes(g, W, t, 14, '255,226,170', 1.6);
  },
];
const cineFall = film('dusus', 6.4, [3], [.16], FALL_SHOTS, ['firstSky', 'firstClouds', 'riverFar', 'riverDeck', 'riverNear']);
function songFall() {
  const n = [[.55, 380, 1.2, 'roar', .55], [2.42, 1500, .8, 'breath', .5], [2.42, 0, .3, 'drum', .6], [3.1, 1100, .6, 'breath', .3]];
  for (let i = 0; i < 6; i++) n.push([i * .2, i % 2 ? 44 : 38, .2, 'bass', .28]);
  [81, 79, 77, 74, 72, 69, 65, 62].forEach((m, i) => n.push([1.3 + i * .14, m, .2, 'pluck', .18]));
  for (let i = 0; i < 10; i++) n.push([3.2 + i * .3, [38, 39, 38, 41][i % 4], .28, 'bass', .28], [3.2 + i * .3, 0, .14, 'drum', i % 2 ? .25 : .45]);
  [62, 65, 68].forEach(m => n.push([3.2, m, 2.8, 'pad', .08]));
  return n;
}

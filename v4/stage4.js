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
function wayTo(b, free) { // Emrah'a giden en kısa yolun ilk adımı
  const px = Math.round(player.x), py = Math.round(player.y), from = new Map([[key(px, py), null]]), q = [[px, py]];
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
function sayDayi(g) { // Emrah'ın konuşma balonu
  if (dayi <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, dayi * 3); g.translate(.5, -.42); g.scale(.01, .01); g.font = '800 34px ui-rounded, system-ui, "Segoe UI", Roboto, sans-serif'; g.textAlign = 'center';
  const w = g.measureText(TXT.uncle).width + 30; box(g, -w / 2 - 4, -36, w + 8, 56, 22, '#2a1605'); poly(g, [[-13, 16], [13, 16], [0, 38]], '#2a1605'); box(g, -w / 2, -32, w, 48, 19, '#fffaf0'); poly(g, [[-9, 14], [9, 14], [0, 31]], '#fffaf0');
  g.fillStyle = '#2a1605'; g.fillText(TXT.uncle, 0, 5); g.restore();
}

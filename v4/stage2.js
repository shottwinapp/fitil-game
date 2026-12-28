'use strict';
/* 2. bölüm, Kartallar yüksekten uçar: kayalık arazi, dalışa geçen kartallar, çığlık ve bölüm öncesi film */

/* ---------- Kayalık arazi; 1 birim bir kare ---------- */
const SLATE = ['#3a3350', '#7d7394', '#bfb4c6', '#5c5273', '#8f8a62'], RUST = [['#4a2430', '#a8482e', '#d9743a', '#f0a552', '#ffd078'], ['#ffe9b0', '#f6c84c', '#f2e2d0']];
function cragGround(g) {
  g.fillStyle = '#cdbfb6'; g.fillRect(0, 0, COLS, ROWS);
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) { // iri taş döşeme
    const s = x * 11 + y * 5; box(g, x + .02, y + .02, .96, .96, .12, (x + y) % 2 ? '#d8cbc0' : '#cabdb6');
    if (rnd(s) > .55) line(g, [[x + .2 + rnd(s + 1) * .2, y + .1], [x + .4 + rnd(s + 2) * .2, y + .45], [x + .3 + rnd(s + 3) * .4, y + .9]], 'rgba(96,78,104,.28)', .025);
  }
  for (let i = 0; i < 40; i++) { const x = rnd(i) * COLS, y = rnd(i + 50) * ROWS, r = .7 + rnd(i + 90) * 1.5, c = ['255,232,190', '120,100,140', '236,180,150', '150,160,130'][i % 4]; disc(g, x, y, r, r * .7, rg(g, x, y, r, `rgba(${c},.3)`, `rgba(${c},0)`)); }
  for (let i = 0; i < 150; i++) { const x = 1.1 + rnd(i + 3) * (COLS - 2.2), y = 1.1 + rnd(i + 700) * (ROWS - 2.2), r = .025 + rnd(i + 9) * .045; disc(g, x + .015, y + .02, r, r * .8, 'rgba(70,54,88,.4)'); disc(g, x, y, r, r * .8, i % 2 ? '#a497a4' : '#e9ded2'); }
  for (let i = 0; i < 60; i++) { const x = 1.1 + rnd(i + 31) * (COLS - 2.2), y = 1.2 + rnd(i + 431) * (ROWS - 2.3); for (let k = -1; k < 2; k++) line(g, [[x, y], [x + k * .05, y - .1 - rnd(i + k) * .05]], i % 3 ? '#8b8f5c' : '#b89a55', .022); } // kuru ot
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (isWall(x, y)) rockAt(g, x, y, x * 13 + y * 7, SLATE);
  // Çevre: sarp kayalar
  for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if (!x || !y || x === COLS - 1 || y === ROWS - 1) { g.fillStyle = '#4a4160'; g.fillRect(x, y, 1.02, 1.02); }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!x || !y || x === COLS - 1 || y === ROWS - 1) peakAt(g, x, y, x * 5 + y * 9);
}
function peakAt(g, x, y, s, dark) { // sivri kaya
  const c = dark ? ['#17152c', '#241f3e', '#332c52'] : ['#2f2844', '#584e72', '#9a8fa8'], a = x + .5 + (rnd(s) - .5) * .2, top = y - .02 - rnd(s + 1) * .1;
  poly(g, [[x - .04, y + 1], [x + .12, y + .42], [a, top], [x + .9, y + .46], [x + 1.04, y + 1]], c[0]);
  poly(g, [[x + .04, y + .96], [x + .18, y + .45], [a, top + .1], [a + .06, y + .5], [x + .46, y + .96]], c[2]);
  poly(g, [[a, top + .1], [x + .83, y + .48], [x + .96, y + .96], [x + .46, y + .96], [a + .06, y + .5]], c[1]);
}
function cragBack(g, w, h, t) {
  g.fillStyle = '#17152c'; g.fillRect(0, 0, w, h); g.scale(t, t);
  for (let y = 0; y < h / t / .8 + 1; y++) for (let x = -1; x < w / t + 1; x++) peakAt(g, x + (y % 2) * .5, y * .8, x * 3 + y * 7, true);
  g.fillStyle = 'rgba(16,14,34,.45)'; g.fillRect(0, 0, w / t + 1, h / t + 1);
}
LANDS.crag = { ground: cragGround, back: cragBack, bush: (g, s) => bushArt(g, s, ...RUST), glow: '255,236,200,.28', dust: '#d9743a' };

/* ---------- Kartallar: st fly | warn | dive | ground | rise, h yükseklik (1 havada, 0 yerde) ---------- */
const EAGLE_DIVE = .3, EAGLE_RISE = .7;
const eagleLow = b => (b.h ?? 1) < .35; // ancak alçaktayken vurur ve vurulur
const EAGLE_WAKE = .7, eagleHurts = b => eagleLow(b) && !(b.st === 'ground' && b.wait > EAGLE_WAKE); // yıldızlar dönerken sersemdir, zarar vermez
function stepEagle(b, kind, dt) {
  if (!b.st) Object.assign(b, { st: 'fly', h: 1, wait: 2.5 + Math.random() * 3, a: Math.random() * 6, gx: b.x, gy: b.y });
  b.wait -= dt;
  const go = (x, y, v) => { const d = Math.hypot(x - b.x, y - b.y), m = Math.min(d, v * dt); if (d > .01) { b.x += (x - b.x) / d * m; b.y += (y - b.y) / d * m; b.a = turnTo(b.a, Math.atan2(y - b.y, x - b.x), dt * 5); } return d < .1; };
  if (b.st === 'fly') { // kayaların üstünden geniş daireler
    if (go(b.gx, b.gy, kind.speed)) { b.gx = 1 + Math.random() * (COLS - 3); b.gy = 1 + Math.random() * (ROWS - 3); }
    if (b.wait > 0 || player.safe > 0 || Math.hypot(player.x - b.x, player.y - b.y) > kind.sees || foes.some(o => o !== b && (o.st === 'warn' || o.st === 'dive'))) return;
    Object.assign(b, { st: 'warn', wait: kind.warn, tx: Math.round(player.x), ty: Math.round(player.y) });
    eagleCry(.3, .85, b.x - player.x);
  } else if (b.st === 'warn') {
    b.a = turnTo(b.a, Math.atan2(b.ty - b.y, b.tx - b.x), dt * 7);
    if (b.wait <= 0) Object.assign(b, { st: 'dive', wait: EAGLE_DIVE, sx: b.x, sy: b.y });
  } else if (b.st === 'dive') {
    const p = Math.min(1, 1 - b.wait / EAGLE_DIVE);
    b.x = b.sx + (b.tx - b.sx) * p; b.y = b.sy + (b.ty - b.sy) * p; b.h = 1 - p * p;
    if (p < 1) return;
    Object.assign(b, { st: 'ground', wait: kind.down, h: 0, x: b.tx, y: b.ty });
    burst(b.x, b.y, '#e9ded2', 10); tone(120, 50, .16, 'triangle', .12);
  } else if (b.st === 'ground') { if (b.wait <= 0) Object.assign(b, { st: 'rise', wait: EAGLE_RISE }); }
  else {
    b.h = Math.min(1, 1 - b.wait / EAGLE_RISE);
    if (b.wait <= 0) Object.assign(b, { st: 'fly', h: 1, wait: kind.calm + Math.random() * 2, gx: 1 + Math.random() * (COLS - 3), gy: 1 + Math.random() * (ROWS - 3) });
  }
}
const turnTo = (a, to, m) => { const d = Math.atan2(Math.sin(to - a), Math.cos(to - a)); return a + Math.max(-m, Math.min(m, d)); };

// Keskin, titreyen ve alçalan çığlık
function cryAt(dest, t, dur, vol) {
  const f = audio.createBiquadFilter(), g = audio.createGain(), lfo = audio.createOscillator(), deep = audio.createGain();
  f.type = 'bandpass'; f.frequency.value = 2900; f.Q.value = .8;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + dur * .55); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  lfo.type = 'sawtooth'; lfo.frequency.value = 34; deep.gain.value = 210; lfo.connect(deep); lfo.start(t); lfo.stop(t + dur);
  for (const [k, type] of [[1, 'sawtooth'], [1.51, 'square']]) {
    const o = audio.createOscillator(), v = audio.createGain(); o.type = type; v.gain.value = k === 1 ? 1 : .35;
    o.frequency.setValueAtTime(1500 * k, t); o.frequency.exponentialRampToValueAtTime(3000 * k, t + .09); o.frequency.setValueAtTime(3000 * k, t + dur * .35); o.frequency.exponentialRampToValueAtTime(1350 * k, t + dur);
    deep.connect(o.frequency); o.connect(v).connect(f); o.start(t); o.stop(t + dur);
  }
  f.connect(g).connect(dest);
}
function eagleCry(vol, dur, side = 0) {
  if (!conf.sound || !audio || audio.state !== 'running') return;
  let out = audio.destination;
  if (audio.createStereoPanner) { const p = audio.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, side / 6)); p.connect(out); out = p; }
  cryAt(out, audio.currentTime, dur, vol);
}
let cryWait = 5;
function cryFar(dt) { // arada uzaktan gelen çığlık
  if ((cryWait -= dt) > 0) return;
  cryWait = 6 + Math.random() * 5;
  const b = foes.find(o => o.st === 'fly'); if (b) eagleCry(.05, .7, b.x - player.x);
}

function eagleTop(g, t, gold, fold) { // üstten, başı sağa bakar; fold dalışta kanatları kapatır
  const c = gold ? ['#6e3f12', '#c98528', '#f0bd58'] : ['#2f1d1c', '#6b4530', '#a87444'], f = Math.sin(t * 7) * .1 * (1 - fold);
  poly(g, [[-.2, -.08], [-.52, -.17], [-.48, 0], [-.52, .17], [-.2, .08]], c[0]); poly(g, [[-.22, -.05], [-.47, -.12], [-.44, 0], [-.47, .12], [-.22, .05]], gold ? '#fff0c4' : '#f4efe6');
  for (const s of [-1, 1]) {
    const P = (x, y) => [x - fold * y * .55, s * y * (1 - fold * .55 + f)], W = [[.2, .06], [.24, .34], [.12, .62], [-.02, .84], [-.08, .74], [-.14, .76], [-.16, .64], [-.24, .64], [-.22, .5], [-.3, .46], [-.24, .3], [-.22, .06]];
    poly(g, W.map(([x, y]) => P(x, y)), c[0]); poly(g, W.map(([x, y]) => P(x * .86, y * .94 + .01)), c[1]);
    poly(g, [[.17, .1], [.18, .34], [.08, .58], [.03, .5], [.06, .1]].map(([x, y]) => P(x, y)), c[2]);
  }
  disc(g, 0, 0, .3, .13, c[0]); disc(g, 0, 0, .26, .1, c[1]);
  poly(g, [[.4, -.09], [.6, -.045], [.7, 0], [.6, .045], [.4, .09]], c[0]); poly(g, [[.42, -.065], [.58, -.03], [.66, 0], [.58, .03], [.42, .065]], '#ffb52e'); disc(g, .36, 0, .14, .12, c[0]); disc(g, .36, 0, .115, .095, '#fbf7ef');
  for (const s of [-1, 1]) disc(g, .41, s * .05, .02, .02, '#1a1014');
}
function eagleUnder(g, b) { // yerdeki izler: gölge, hedef ve inmiş kartal
  const h = b.h ?? 1, gold = b.type === 'gold';
  if (b.st === 'warn' || b.st === 'dive') {
    const x = b.tx - b.x + .5, y = b.ty - b.y + .5, p = b.st === 'warn' ? 1 - b.wait / FOES[b.type].warn : 1;
    g.globalAlpha = .28 + p * .3; disc(g, x, y, .2 + p * .28, .16 + p * .24, '#2a1830'); g.globalAlpha = 1;
    g.strokeStyle = Math.sin(clock * 24) > 0 ? '#ff3d4e' : '#ffd45e'; g.lineWidth = .07; g.beginPath(); g.arc(x, y, .92 - p * .44, 0, 6.2832); g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; line(g, [[x + Math.cos(a) * .3, y + Math.sin(a) * .3], [x + Math.cos(a) * .46, y + Math.sin(a) * .46]], '#ff3d4e', .06); }
  }
  g.globalAlpha = .34 - h * .14; disc(g, .5, .62, .3 + h * .16, .13 + h * .08, '#1e1430'); g.globalAlpha = 1;
  if (b.st !== 'ground') return;
  const shake = b.wait < EAGLE_WAKE ? Math.sin(clock * 40) * .02 : 0;
  g.save(); g.translate(shake - .06, -.1); g.scale(1.12, 1.12); eagle(g, { t: clock * .35, angry: gold }); g.restore();
  if (b.wait > EAGLE_WAKE) for (let i = 0; i < 3; i++) { const a = clock * 4 + i * 2.1; heartless(g, .5 + Math.cos(a) * .34, -.02 + Math.sin(a) * .1); }
}
const heartless = (g, x, y) => poly(g, Array.from({ length: 8 }, (_, i) => { const a = i * .785, r = i % 2 ? .03 : .075; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), '#ffe07a'); // sersemlik yıldızı
function eagleOver(g, b) { // havadaki kartal her şeyin üstünde
  if (b.st === 'ground') return;
  const h = b.h ?? 1, warn = b.st === 'warn', s = 1 + h * .35 + (warn ? .12 : 0);
  g.save(); g.translate(.5, .5 - h * .75 + (warn ? Math.sin(clock * 30) * .025 : Math.sin(clock * 2 + b.y) * .05)); g.rotate(b.a || 0); g.scale(s, s);
  eagleTop(g, clock * (warn ? 2 : 1) + b.hue, b.type === 'gold', b.st === 'dive' ? .8 : 0); g.restore();
}

/* ---------- Bölüm öncesi film ---------- */
Object.assign(PLATES, {
  peakFar: [wide(2, 8), .7, (q, w) => { washRidge(q, w, 6.2, 2.4, 3.1, '214,150,150', '108,84,140', '250,206,170', .4); washRidge(q, w, 7.2, 1.7, 7.7, '176,118,132', '80,60,116', '224,160,150', .45); }],
  peakLand: [wide(2, 9), 1.2, (q, w) => {
    for (const [x, y, s] of [[-8.2, 8, 3.2], [7.4, 8, 5.2], [10.2, 8.2, 3.8], [4.6, 8.1, 2.4]]) { // sarp kayalar
      fp(q, `M${x - s * .62},${y + .6} L${x - s * .42},${y - s * .45} L${x - s * .2},${y - s * .52} L${x - s * .04},${y - s} L${x + s * .16},${y - s * .86} L${x + s * .3},${y - s * .4} L${x + s * .5},${y - s * .28} L${x + s * .66},${y + .6}Z`, lg(q, x - s * .6, y - s, x + s * .6, y, '#f0c4a4', '#a27c94', '#4f3d68'), INK, .06);
      for (let i = 0; i < 9; i++) { const a = x + (rnd(i + s) - .5) * s * .7, b = y - rnd(i + s * 3) * s * .55; line(q, [[a, b], [a + .12, b + .35], [a + .04, b + .6]], 'rgba(62,40,88,.35)', .035); }
    }
    fp(q, `M${-w / 2},7.6 C-7,7.35 -3,7.75 0,7.55 C4,7.35 7,7.7 ${w / 2},7.5 L${w / 2},11 L${-w / 2},11Z`, lg(q, -9, 7, 9, 10, '#e6c3a6', '#a9869a', '#594670'), INK, .05);
    for (let i = 0; i < 60; i++) { const x = (rnd(i) - .5) * w, y = 7.95 + rnd(i + 9) * 1.4, r = .05 + rnd(i + 5) * .13; disc(q, x, y, r, r * .6, 'rgba(66,44,92,.5)'); disc(q, x - .02, y - .03, r * .9, r * .5, i % 2 ? '#dcc0b4' : '#9c86a4'); }
    for (let i = 0; i < 26; i++) { const x = (rnd(i + 70) - .5) * w, y = 7.75 + rnd(i + 90) * 1; for (let k = -2; k < 3; k++) line(q, [[x, y], [x + k * .07, y - .26 - rnd(i + k) * .14]], i % 2 ? '#b98a4e' : '#8f7f58', .035); }
  }],
});
function eagleGlide(g, { t, flap = 0, claw = 0 }) { // önden, kanatlar açık; 1 birim ~ 1/100
  for (const s of [-1, 1]) {
    g.save(); g.scale(s, 1); g.rotate(-Math.sin(t * 6) * .16 * flap - .08);
    fp(g, 'M6,-8 C36,-46 84,-62 140,-42 L176,-30 L158,-22 L178,-8 L154,-6 L168,10 L142,6 L148,24 L122,16 L122,34 L98,20 C70,30 36,26 6,18Z', lg(g, 0, -40, 120, 30, '#8a5a3a', '#5a3a2c', '#2f1d24'), LINE, 3);
    fp(g, 'M14,-8 C42,-34 82,-44 126,-32 C96,-18 54,-4 14,6Z', '#a87444'); for (let i = 0; i < 6; i++) line(g, [[36 + i * 17, -8 + i], [40 + i * 18, 18 - i]], 'rgba(36,20,30,.5)', 2);
    g.restore();
  }
  fp(g, 'M-14,24 L-26,58 L-8,52 L0,62 L8,52 L26,58 L14,24Z', '#f4efe6', LINE, 2.6);
  fp(g, 'M-20,-14 C-26,14 -16,36 0,42 C16,36 26,14 20,-14Z', lg(g, -20, 0, 20, 10, '#8a5a3a', '#4a2e28'), LINE, 3); for (let i = 0; i < 4; i++) line(g, [[-10, -2 + i * 9], [0, 5 + i * 9], [10, -2 + i * 9]], '#a87444', 2);
  for (const s of [-1, 1]) if (claw) { const y = 34 + claw * 16; line(g, [[s * 9, 28], [s * 13, y]], '#c9861e', 7); for (const k of [-6, 0, 6]) fp(g, `M${s * 13 + k - 3},${y - 2} q3,16 ${-k * .5},20 q-1,-8 -5,-18Z`, '#ffc04a', LINE, 1.6); }
  fp(g, 'M-17,-14 C-20,-40 20,-40 17,-14 L10,-6 L4,-10 L0,-2 L-5,-10 L-10,-6Z', '#fbf7ef', LINE, 2.6);
  fp(g, 'M-7,-22 C-4,-27 4,-27 7,-22 C6,-12 3,-6 0,-3 C-2,-8 -6,-12 -7,-22Z', '#ffb52e', LINE, 2);
  for (const s of [-1, 1]) { disc(g, s * 10, -24, 3.6, 3.4, '#ffd23c'); disc(g, s * 9.4, -23.6, 1.6, 2.2, '#1a1014'); line(g, [[s * 4, -25], [s * 15, -31]], '#3a2420', 3); }
}
function eagleHead(g, open, t) { // yandan yakın plan, sola bakar
  fp(g, 'M20,40 C70,30 130,60 170,150 L-60,150 C-50,100 -20,60 20,40Z', lg(g, 0, 40, 120, 150, '#7a4e34', '#4a2e2a', '#241620'), LINE, 3);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { const x = -34 + i * 24 + (r % 2) * 12 + r * 2, y = 74 + r * 17; if (y > 58 + Math.abs(x - 40) * .22) fp(g, `M${x - 11},${y} Q${x},${y + 21} ${x + 11},${y}`, null, 'rgba(214,154,100,.55)', 2.2); }
  g.save(); g.translate(-30, 6); g.rotate(-open * .5); // alt gaga
  fp(g, 'M4,-2 C-16,0 -36,6 -44,16 C-28,24 -6,20 10,12Z', '#e08a1e', LINE, 2.6); g.restore();
  if (open > .05) { g.save(); g.globalAlpha = Math.min(1, open * 3); fp(g, `M-24,4 L-64,${4 + open * 4} L-62,${14 + open * 20} L-22,${10 + open * 14}Z`, '#5a1220'); fp(g, `M-26,${10 + open * 8} Q-46,${2 + open * 12} -58,${10 + open * 10} Q-44,${14 + open * 14} -26,${14 + open * 10}Z`, '#e0566a', LINE, 1.6); g.restore(); }
  fp(g, 'M-34,-26 C-24,-66 34,-76 62,-42 C80,-18 84,20 104,62 L84,52 L82,78 L62,58 L52,84 L36,58 L18,78 L10,50 L-8,56 C-14,36 -26,18 -34,6Z', lg(g, -30, -50, 90, 60, '#fffdf6', '#ece2dc', '#b9a6bc'), LINE, 3.2);
  for (let i = 0; i < 15; i++) { const x = 8 + rnd(i) * 60, y = -38 + rnd(i + 4) * 76; line(g, [[x, y], [x + 9, y + 11]], 'rgba(120,96,130,.4)', 2); }
  fp(g, 'M-24,-34 C-52,-42 -84,-28 -94,-4 C-98,8 -96,22 -90,32 C-84,14 -70,8 -30,8 C-22,0 -20,-20 -24,-34Z', lg(g, -60, -40, -50, 30, '#ffe07a', '#ffb52e', '#d87a1a'), LINE, 3); disc(g, -46, -18, 4, 2.6, '#8a4a18');
  fp(g, 'M-20,-20 C-8,-34 14,-32 20,-20 C12,-8 -10,-8 -20,-20Z', '#3a2420'); disc(g, 1, -20, 10, 9.4, '#ffc72e'); disc(g, 1, -20, 7, 7, '#ff8a1e'); disc(g, 0, -20, 3.6 - open * 1.4, 4.4, '#140a10'); disc(g, -3, -23.5, 1.8, 1.8, '#fff');
  fp(g, 'M-28,-26 C-10,-42 16,-42 30,-28 C14,-32 -6,-31 -28,-26Z', '#d9ccd0', LINE, 2.4); // çatık kaş
}
const peakBack = (g, W, t, cam) => { deep(g, cam, .05, () => plate(g, W, 'firstSky')); deep(g, cam, .15, () => { g.translate(t * .15, 0); plate(g, W, 'firstClouds'); }); deep(g, cam, .35, () => plate(g, W, 'peakFar')); deep(g, cam, .55, () => { g.save(); g.translate(1 - t * .3, 5.9); g.globalAlpha = .7; plate(g, W, 'mist'); g.restore(); }); };
const PEAK_SHOTS = [
  (g, W, t) => { // Emrah kayalıklara varır, kartallar yukarıda döner
    const cam = { z: 1 + ease(t, 0, 3) * .08, fx: 0, fy: 6, x: mix(-.8, .6, ease(t, 0, 3)) }, x = mix(-8.4, -2.2, ease(t, -.6, 2.7));
    peakBack(g, W, t, cam);
    deep(g, cam, .7, () => { for (let i = 0; i < 4; i++) { const a = t * .9 + i * 1.6; cel(g, 'far' + i, [2.6 + Math.cos(a) * (2.4 + i * .5) - 1.2, 2.3 + Math.sin(a) * .8 - .8, 2.4, 1.8], q => { q.translate(2.6 + Math.cos(a) * (2.4 + i * .5), 2.3 + Math.sin(a) * .8); q.scale(.0052 + i * .0006, .0052 + i * .0006); eagleGlide(q, { t: t + i, flap: .8 }); }, SUN); } });
    deep(g, cam, 1, () => { plate(g, W, 'peakLand'); actorCel(g, 'emrah', x, 8.3, 3.7, emrahCel, { t, flow: -.6, head: -.06, pose: stride(t * 8, 26, 14, .14), face: { ...CALM, look: .8, up: ease(t, 1.6, 2.4) * .9, fierce: .3, worry: ease(t, 1.8, 2.6) * .5, lid: 1.05 } }, SUN, 8.3); });
    drift(g, W, t, 14, -3, ['#d9743a', '#f0a552', '#8f7f58']); motes(g, W, t, 18, '255,226,170', 2);
  },
  (g, W, t) => { // yakın plan: kartal çığlık atar
    const open = track(t, [[2.7, 0], [3.1, 0], [3.28, 1], [4.1, .9], [4.4, .2]], settle), jolt = open * Math.sin(t * 60) * .05, cam = { z: 1.05 + ease(t, 2.6, 4.6) * .16, fx: 0, fy: 4, x: jolt, y: jolt * .6 };
    peakBack(g, W, t, { ...cam, z: 1.5, y: -1.4 });
    lit(g, () => { for (let i = 0; i < 3; i++) { const p = ((t - 3.1) * 1.6 + i / 3) % 1; if (open < .4 || p < 0) continue; g.globalAlpha = (1 - p) * .5; g.beginPath(); g.arc(-3.4, 4.6, .6 + p * 5, 2.3, 4); g.strokeStyle = '#fff0c8'; g.lineWidth = .1; g.stroke(); } g.globalAlpha = 1; });
    deep(g, cam, 1, () => cel(g, 'head', [-4.4, -.8, 14, 11.6], q => { q.translate(1.3, 4.7); q.rotate(-open * .1); q.scale(.05, .05); eagleHead(q, open, t); }, SUN, undefined, .5, 20));
    drift(g, W, t, 10, -6, ['#6b4530', '#f4efe6']);
  },
  (g, W, t) => { // gölge geçer, kartal dalar, Emrah eğilip doğrulur
    const p = (t - 5) / .95, duck = ease(t, 5.05, 5.3) * (1 - ease(t, 6, 6.35)), cam = { z: 1.08, fx: 0, fy: 6.5, x: -.3, y: duck * .1 };
    peakBack(g, W, t, cam);
    deep(g, cam, 1, () => {
      plate(g, W, 'peakLand');
      if (p > -.4 && p < 1.3) disc(g, mix(8.5, -8.5, p), 8.35, 2.3, .3, 'rgba(34,18,50,.42)');
      actorCel(g, 'emrah', -1.6, 8.5, 4.9, emrahCel, { t, flow: -.4 - duck * .5, head: track(t, [[4.6, -.22], [5.1, -.3], [5.4, .16], [6.3, -.04]]), pose: track(t, [[4.6, EM.stand], [5.02, EM.stand], [5.28, EM.crouch], [5.95, EM.crouch], [6.35, EM.stand]], settle),
        face: track(t, [[4.6, { ...CALM, look: .9, up: 1, worry: .8, lid: 1.25, open: .3 }], [5.3, { ...CALM, look: -.4, worry: 1, open: .5, lid: .7 }], [6.3, { ...CALM, look: .8, up: .6, fierce: 1, smile: -.2, lid: 1 }]]) }, SUN, 8.5);
      if (p > -.3 && p < 1.4) { const x = mix(9.5, -10, p), y = 1.2 + Math.sin(Math.max(0, Math.min(1, p)) * 3.14) * 1.1; cel(g, 'swoop', [x - 5, y - 3, 10, 6.4], q => { q.translate(x, y); q.rotate(.22 - p * .4); q.scale(.026, .026); eagleGlide(q, { t: t * 1.3, flap: .5, claw: 1 }); }, SUN, undefined, .5, 24); }
    });
    drift(g, W, t, 20, -9, ['#6b4530', '#f4efe6', '#d9743a']);
  },
];
const cinePeaks = film('kayalik', 7, [2.6, 4.6], [.25, .16], PEAK_SHOTS, ['firstSky', 'firstClouds', 'peakFar', 'mist', 'peakLand']);
function songPeaks() {
  const n = [];
  [[45, 52, 57, 60], [43, 50, 55, 58]].forEach((c, b) => { for (let i = 0; i < 6; i++) n.push([b * 1.3 + i * .21, c[[0, 1, 2, 3, 2, 1][i]], .3, 'pluck', .16]); n.push([b * 1.3, c[0] - 12, 1.2, 'bass', .24]); });
  n.push([.9, 0, .5, 'cry', .06], [2.7, 38, .5, 'bass', .3], [3.12, 0, 1.25, 'cry', .3], [5.05, 0, .8, 'cry', .2]);
  for (let i = 0; i < 9; i++) n.push([3.1 + i * .3, i % 2 ? 39 : 38, .28, 'bass', .28], [3.1 + i * .3, 0, .15, 'drum', .45]);
  [62, 63, 68].forEach(m => n.push([3.1, m, 2.6, 'pad', .09])); [57, 62, 65, 69].forEach(m => n.push([6, m, 1, 'pad', .09])); n.push([6, 38, 1, 'bass', .28], [6, 0, .2, 'drum', .5]);
  return n;
}

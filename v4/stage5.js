'use strict';
/* 5. bölüm, Ormanın kralı: orman, kükreyip sürüyü çağıran kral aslan, atlayan dişi aslanlar, saklanılan yüksek otlar ve bölüm öncesi film */

/* ---------- Orman; 1 birim bir kare ---------- */
const FERN = [['#1b3a2c', '#8c4a1e', '#c4702a', '#e59a3c', '#ffc766'], ['#e8554e', '#fff0cc', '#ffd45e']];
function forestGround(g) {
  g.fillStyle = '#5f8f68'; g.fillRect(0, 0, COLS, ROWS);
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if ((x + y) % 2) { g.fillStyle = '#699a6f'; g.fillRect(x, y, 1, 1); }
  for (let i = 0; i < 44; i++) { const x = rnd(i) * COLS, y = rnd(i + 50) * ROWS, r = .8 + rnd(i + 90) * 1.5, c = ['255,236,150', '30,74,66', '200,150,80', '110,170,110'][i % 4]; disc(g, x, y, r, r * .7, rg(g, x, y, r, `rgba(${c},.24)`, `rgba(${c},0)`)); }
  for (let i = 0; i < 260; i++) { const x = 1 + rnd(i + 3) * (COLS - 2), y = 1.1 + rnd(i + 700) * (ROWS - 2.1); line(g, [[x, y], [x + (rnd(i) - .5) * .09, y - .06 - rnd(i + 9) * .08]], i % 3 ? 'rgba(38,82,60,.55)' : 'rgba(200,226,140,.55)', .025); }
  for (let i = 0; i < 150; i++) { // dökülen yapraklar
    const x = 1.1 + rnd(i + 21) * (COLS - 2.2), y = 1.1 + rnd(i + 321) * (ROWS - 2.2); g.save(); g.translate(x, y); g.rotate(rnd(i) * 6); g.beginPath(); g.ellipse(0, 0, .065, .032, 0, 0, 6.29); g.fillStyle = ['#d9843a', '#c25a30', '#e8b84c', '#8a5a34'][i % 4]; g.fill(); line(g, [[-.06, 0], [.06, 0]], 'rgba(70,34,20,.45)', .012); g.restore();
  }
  for (const k of level.grass || []) { const [x, y] = k.split(',').map(Number); disc(g, x + .5, y + .6, .56, .44, 'rgba(24,58,44,.5)'); disc(g, x + .5, y + .58, .47, .36, '#3f7350'); }
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (isWall(x, y)) trunkAt(g, x, y, x * 13 + y * 7);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!x || !y || x === COLS - 1 || y === ROWS - 1) { g.fillStyle = '#1f4238'; g.fillRect(x, y, 1.02, 1.02); }
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!x || !y || x === COLS - 1 || y === ROWS - 1) firTop(g, x + .5, y + .48, .56 + rnd(x * 3 + y) * .06, x * 1.7 + y * 2.3);
}
function firTop(g, x, y, r, s, dark) { // yukarıdan bakılan çam: üst üste yıldızlar
  const c = dark ? ['#0f2a28', '#163832', '#1f493d', '#2a5a48'] : ['#16382f', '#22543f', '#34704f', '#5a985f'];
  disc(g, x + r * .14, y + r * .22, r, r * .96, 'rgba(8,22,26,.4)');
  c.forEach((col, j) => { const R = r * (1.08 - j * .27); poly(g, Array.from({ length: 18 }, (_, i) => { const a = i * .349 + s + j * .5, q = R * (i % 2 ? .66 : 1); return [x - j * r * .035 + Math.cos(a) * q, y - j * r * .06 + Math.sin(a) * q]; }), col); });
}
function trunkAt(g, x, y, s) { // kırılmayan: yosunlu kalın kütük
  disc(g, x + .54, y + .82, .48, .17, 'rgba(18,42,36,.5)');
  for (const k of [-1, 0, 1]) disc(g, x + .5 + k * .3, y + .84, .17, .1, '#3a2114');
  box(g, x + .07, y + .3, .86, .58, .16, '#3a2114'); box(g, x + .11, y + .34, .78, .5, .13, '#7a4c2c');
  for (let i = 0; i < 6; i++) { const a = x + .18 + i * .125 + (rnd(s + i) - .5) * .04; line(g, [[a, y + .56], [a + .015, y + .82]], i % 2 ? '#5a3620' : '#97623a', .03); }
  disc(g, x + .5, y + .36, .44, .3, '#3a2114'); disc(g, x + .5, y + .35, .4, .26, '#d3a060');
  for (const [r, c] of [[.32, '#b98048'], [.27, '#dcae70'], [.19, '#b98048'], [.145, '#e4bb80'], [.07, '#a86f3c']]) disc(g, x + .48, y + .35, r, r * .65, c);
  for (let i = 0; i < 5; i++) { const a = 2.2 + rnd(s + i) * 2.4; disc(g, x + .5 + Math.cos(a) * .37, y + .36 + Math.sin(a) * .22, .11, .06, i % 2 ? '#5f9a4c' : '#86ba58'); }
  for (let i = 0; i < 4; i++) disc(g, x + .14 + rnd(s + i + 5) * .7, y + .86, .1, .05, '#5f9a4c');
  if (s % 3 === 0) for (const [a, b, r] of [[.8, .74, .1], [.68, .82, .07]]) { box(g, x + a - .03, y + b, .06, .12, .02, '#fff0dc'); disc(g, x + a, y + b, r, r * .7, '#8c2430'); disc(g, x + a, y + b - .01, r * .85, r * .55, '#e8554e'); disc(g, x + a - r * .3, y + b - .02, .018, .015, '#fff'); disc(g, x + a + r * .35, y + b, .015, .013, '#fff'); }
}
function forestBack(g, w, h, t) {
  g.fillStyle = '#0d2322'; g.fillRect(0, 0, w, h); g.scale(t, t);
  for (let y = 0; y < h / t / .85 + 1; y++) for (let x = 0; x < w / t + 1; x++) firTop(g, x + (y % 2) * .5, y * .85, .64, x * 2.1 + y * 1.3, true);
  g.fillStyle = 'rgba(10,20,30,.5)'; g.fillRect(0, 0, w / t + 1, h / t + 1);
}
function forestBush(g, s) { // kırılabilenler: güz çalısı, odun yığını, yeşil çalı
  if (s !== 1) return s ? bushArt(g, s, '#16382f #2a6448 #3f8656 #63a862 #9ccf74'.split(' '), FERN[1]) : bushArt(g, s, ...FERN);
  disc(g, .5, .88, .45, .1, 'rgba(18,42,36,.5)');
  for (const [x, y] of [[.27, .72], [.73, .72], [.5, .72], [.38, .46], [.63, .46], [.5, .22]]) { disc(g, x, y, .185, .175, '#3a2114'); disc(g, x, y, .15, .14, '#8a5630'); disc(g, x, y, .115, .105, '#e0b070'); disc(g, x, y, .07, .062, '#c08a50'); disc(g, x, y, .035, .03, '#e8c088'); }
  for (const [x, y] of [[.16, .6], [.84, .58], [.42, .1]]) disc(g, x, y, .08, .045, '#6fa654');
}
function blades(g, x, y, w, h, n, t, s) { // sallanan yüksek otlar; (x,y) sol alt köşe
  for (let i = 0; i < n; i++) {
    const a = x + (i + .5) / n * w + (rnd(s + i) - .5) * .06 * h, l = h * (.68 + rnd(s + i * 3) * .4), sw = (Math.sin(t * 2 + a * 1.6 + i) * .12 + (rnd(s + i * 5) - .5) * .3) * h, b = y - rnd(s + i * 7) * .12 * h, q = .075 * h + .01;
    poly(g, [[a - q, b], [a + sw * .4 - q * .8, b - l * .55], [a + sw, b - l], [a + sw * .4 + q * .8, b - l * .5], [a + q, b]], ['#2f6a44', '#5d9a50', '#93c15c', '#d3d76e'][(i * 7 + (s | 0)) % 4]);
    if (i % 5 === 2) disc(g, a + sw, b - l, .035 * h, .085 * h, '#e8c26a');
  }
}
function forestOver(g) { // otlar içindekinin önünde durur
  const me = key(Math.round(player.x), Math.round(player.y));
  for (const k of level.grass) { const [x, y] = k.split(',').map(Number); g.globalAlpha = k === me ? .86 : 1; blades(g, x + .04, y + .8, .92, .7, 11, clock, x * 5 + y * 3); blades(g, x + .02, y + 1, .96, .5, 11, clock, x * 7 + y * 11); }
  g.globalAlpha = 1;
  if (!hides()) return;
  g.save(); g.translate(player.x + .5, player.y - .28); disc(g, 0, 0, .24, .2, '#16382f'); disc(g, 0, 0, .2, .16, '#dff2c0'); // üstü çizili göz: seni görmüyorlar
  g.beginPath(); g.ellipse(0, 0, .13, .07, 0, 0, 6.29); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#16382f'; g.lineWidth = .025; g.stroke(); disc(g, 0, 0, .045, .045, '#16382f'); line(g, [[-.13, .1], [.13, -.1]], '#d8323f', .045); g.restore();
}
LANDS.forest = { ground: forestGround, back: forestBack, bush: forestBush, over: forestOver, reset: () => voxOf('lion'), glow: '255,240,180,.3', dust: '#d9843a' };

/* ---------- Aslanlar ---------- */
const hides = () => !!level.grass?.includes(key(Math.round(player.x), Math.round(player.y))); // yüksek otta görünmez
const HUNT = 5; // sürünün çağrıdan sonra koştuğu en uzun süre
function prideStep(dt) {
  for (const b of foes) if (FOES[b.type].pride) {
    b.calm = Math.max(0, (b.calm ?? FOES[b.type].calm * .5) - dt); b.lost = Math.max(0, (b.lost || 0) - dt);
    if (b.hunt && (b.hunt.t -= dt) <= 0) b.hunt = null;
  }
}
function callPride(k) { // kral kükredi: herkes Emrah'ın son görüldüğü yere koşar
  for (const b of foes) if (FOES[b.type].pride && !(b.dash > 0) && !(b.hiss > 0)) b.hunt = { ...k.mark, t: HUNT };
}
function stepPride(b, kind, dt, free) { // true: bu adımı aslan kendisi yönetti
  const px = Math.round(player.x), py = Math.round(player.y), seen = player.safe <= 0 && !hides(), far = Math.hypot(player.x - b.x, player.y - b.y);
  if (b.hiss > 0) {
    if (kind.king && seen) b.mark = { x: px, y: py };
    if ((b.hiss -= dt) > 0) return true;
    if (kind.king) { b.calm = kind.calm; callPride(b); } else { b.dash = kind.leap; b.angry = true; }
  }
  if (b.angry && !b.hunt) {
    if (b.dash > 0 && free(b.fx + b.dx, b.fy + b.dy)) { b.dash--; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy; return true; }
    b.angry = false; b.dash = 0; b.rest = kind.rest;
  }
  if (b.lost > 0) return true; // iz arıyor
  if (kind.king) {
    if (seen && !b.hunt && b.calm <= 0 && far < kind.sees) { b.hiss = kind.hiss; b.mark = { x: px, y: py }; voxNow('lion', .8, b.x - player.x); buzz(60); return true; }
  } else if (seen && b.rest <= 0 && far < kind.sees) {
    const aim = sight(b);
    if (aim && free(b.fx + aim[0], b.fy + aim[1])) { b.hunt = null; [b.dx, b.dy] = aim; b.hiss = kind.hiss; growl(.12, .4, 1.7); return true; }
  }
  if (!b.hunt) return false;
  const way = (b.fx !== b.hunt.x || b.fy !== b.hunt.y) && wayTo(b, free, b.hunt.x, b.hunt.y);
  if (!way || !free(b.fx + way[0], b.fy + way[1])) { b.hunt = null; b.lost = 1.1; return true; }
  [b.dx, b.dy] = way; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy;
  return true;
}

function lionArt(g, { t = 0, step = 0, king = false, mad = false, roar = false, low = 0 }) { // 1x1 kutuda, önden; low: atlamadan önce yere siner
  const edge = '#4e2413', fur = king ? '#e09a38' : '#e8b45e', hi = king ? '#f4bd5e' : '#f8d58c', cream = '#fff0cc', w = step * .05, up = roar ? .05 : -low * .13;
  disc(g, .5, .95, .36, .06, 'rgba(14,34,30,.45)');
  { const a = Math.sin(t * (mad ? 11 : 4)) * .07, P = [[.72, .84], [.88, .8], [.96 + a * .5, .64], [.93 + a, .48]]; line(g, P, edge, .1); line(g, P, fur, .055); disc(g, .93 + a, .46, .075, .085, edge); disc(g, .93 + a, .46, .05, .06, king ? '#8c3a18' : '#a8622a'); }
  for (const s of [-1, 1]) { disc(g, .5 + s * .2, .86 + s * w, .13, .1, edge); disc(g, .5 + s * .2, .85 + s * w, .1, .075, fur); }
  disc(g, .5, .73 - up * .6, .28, .21, edge); disc(g, .5, .73 - up * .6, .245, .178, fur); disc(g, .5, .78 - up * .6, .13, .12, cream);
  for (const s of [-1, 1]) { const x = .5 + s * (.13 + low * .12), y = .9 - s * w; line(g, [[.5 + s * .13, .72 - up], [x, y]], edge, .15); line(g, [[.5 + s * .13, .72 - up], [x, y]], hi, .095); disc(g, x, y, .085, .06, edge); disc(g, x, y - .005, .062, .04, cream); if (mad) for (const k of [-.03, 0, .03]) line(g, [[x + k, y + .02], [x + k, y + .06]], '#fff', .018); }
  const y = .4 - up, W = .5;
  if (king) for (const [R, n, c, o] of [[.46, 18, edge, 0], [.42, 18, '#7a2e14', 0], [.355, 16, '#b04e1e', .2], [.3, 14, '#d4742c', .1]]) poly(g, Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n + o + Math.sin(t * (mad ? 9 : 2.5) + i) * .025, r = R * (i % 2 ? .84 : 1 + (roar ? .08 : 0)); return [W + Math.cos(a) * r, y + .02 + Math.sin(a) * r * .97]; }), c);
  for (const s of [-1, 1]) { const x = W + s * .185, e = y - .185; disc(g, x, e, .09, .09, edge); disc(g, x, e, .062, .062, fur); disc(g, x, e + .01, .035, .035, '#b0683a'); }
  disc(g, W, y, .265, .245, edge); disc(g, W, y, .232, .212, fur); disc(g, W, y - .08, .13, .09, hi);
  if (roar || mad) { const o = roar ? .115 : .05; disc(g, W, y + .13, .1, o + .025, edge); disc(g, W, y + .13, .078, o, '#5a1220'); if (roar) disc(g, W, y + .2, .05, .03, '#e0566a'); for (const s of [-1, 1]) { poly(g, [[W + s * .06, y + .08], [W + s * .02, y + .08], [W + s * .042, y + .15]], '#fff'); if (roar) poly(g, [[W + s * .05, y + .23], [W + s * .02, y + .23], [W + s * .035, y + .18]], '#fff'); } }
  for (const s of [-1, 1]) { disc(g, W + s * .06, y + .075, .078, .058, cream); for (const k of [0, 1]) line(g, [[W + s * .09, y + .07 + k * .03], [W + s * .2, y + .055 + k * .05]], 'rgba(78,36,19,.55)', .01); }
  poly(g, [[W - .055, y + .01], [W + .055, y + .01], [W, y + .07]], '#5a2018'); if (!roar) line(g, [[W, y + .06], [W, y + .1]], edge, .018);
  for (const s of [-1, 1]) { const x = W + s * .105; disc(g, x, y - .04, .046, mad ? .038 : .048, edge); disc(g, x, y - .04, .036, mad ? .028 : .038, mad ? '#ffe04a' : '#fffbe8'); disc(g, x, y - .037, .016, .026, '#1a0f14'); line(g, mad ? [[W + s * .045, y - .055], [W + s * .165, y - .115]] : [[W + s * .06, y - .1], [W + s * .15, y - .1]], edge, .03); }
  if (king) { const c = y - .235 - (roar ? .01 : 0); poly(g, [[W - .15, c + .03], [W - .17, c - .14], [W - .08, c - .06], [W, c - .18], [W + .08, c - .06], [W + .17, c - .14], [W + .15, c + .03]], edge); poly(g, [[W - .125, c + .008], [W - .14, c - .09], [W - .075, c - .025], [W, c - .13], [W + .075, c - .025], [W + .14, c - .09], [W + .125, c + .008]], '#ffd23f'); disc(g, W, c - .035, .025, .03, '#e8404e'); }
}
function drawKing(g, b) {
  const roar = b.hiss > 0, s = 1.4;
  if (b.safe > 0 && Math.floor(clock * 12) % 2) g.globalAlpha = .45;
  g.save(); g.translate(.5 + (roar ? Math.sin(clock * 50) * .03 : 0), .96); g.scale(s, s); g.translate(-.5, -.95); lionArt(g, { t: clock, step: Math.sin(clock * (b.hunt ? 14 : 7)), king: true, mad: roar || !!b.hunt, roar }); g.restore();
  g.globalAlpha = 1;
  if (roar) for (let i = 0; i < 3; i++) { const p = (clock * 1.5 + i / 3) % 1; g.globalAlpha = (1 - p) * .7; g.beginPath(); g.arc(.5, .4, .6 + p * 2.4, 0, 6.2832); g.strokeStyle = '#fff0c8'; g.lineWidth = .06; g.stroke(); } g.globalAlpha = 1;
  for (let i = 0; i < b.hp; i++) disc(g, .5 + (i - (b.hp - 1) / 2) * .2, -.62, .07, .07, '#ff5f80');
  if (roar) { g.save(); g.translate(.62, -.3); warnMark(g); g.restore(); } else if (b.lost > 0) { g.save(); g.translate(.5, -.62); balloon(g, '?', b.lost * 3); g.restore(); }
}
function drawLioness(g, b) {
  const low = b.hiss > 0, jump = b.angry && b.dash >= 0 && !b.hunt;
  g.save(); if (low) g.translate(Math.sin(clock * 50) * .02, 0); if (jump) g.translate(0, -.12);
  lionArt(g, { t: clock, step: Math.sin(clock * (b.hunt || jump ? 18 : 8) + b.hue), mad: low || jump || !!b.hunt, low: low ? 1 : 0 }); g.restore();
  if (low) warnMark(g); else if (b.lost > 0) { g.save(); g.translate(.5, -.3); balloon(g, '?', b.lost * 3); g.restore(); }
}

/* ---------- Bölüm öncesi film ---------- */
Object.assign(PLATES, {
  woodFar: [wide(0, 9), .8, (q, w) => {
    washRidge(q, w, 5.2, 1.5, 3.3, '196,170,140', '92,96,130', '250,220,170', .3);
    for (let i = 0; i < 60; i++) { const p = i / 60; pine(q, (rnd(i + 12) - .5) * w, 6.1 + p * .5, 2.6 + rnd(i) * 1.7, ['#7a9a8c', '#5f8a7c', '#4c7a6c', '#3a655c'][Math.floor(p * 4)]); }
    q.fillStyle = lg(q, 0, 5.7, 0, 7, 'rgba(120,150,110,0)', '#7f9f72', '#6b9a58'); q.fillRect(-w / 2, 5.7, w, 3.3);
  }],
  woodLand: [wide(0, 11), 1.1, (q, w) => {
    for (const [x, r, s] of [[-10.6, .62, 1], [-6.9, .42, 4], [4.7, .4, 9], [8.6, .6, 14], [12.2, .5, 20]]) { // yakın ağaç gövdeleri
      fp(q, `M${x - r},-1 L${x - r * .9},5.8 Q${x - r},6.6 ${x - r * 2},6.95 L${x + r * 2},6.95 Q${x + r},6.6 ${x + r * .95},5.8 L${x + r},-1Z`, lg(q, x - r, 0, x + r, 0, '#b5794a', '#7c4a30', '#432a34'), LINE, .06);
      for (let i = 0; i < 16; i++) { const a = x + (rnd(s + i) - .5) * r * 1.5, y = -.6 + rnd(s + i + 30) * 6; line(q, [[a, y], [a + .04, y + .5 + rnd(i) * .6]], i % 2 ? 'rgba(50,26,34,.5)' : 'rgba(255,210,150,.3)', .04); }
      for (let i = 0; i < 7; i++) disc(q, x - r * .7 + rnd(s + i) * r * .6, 4.6 + rnd(s + i + 9) * 2, .17, .1, i % 2 ? '#5f9a4c' : '#8fbf5c');
    }
    for (let i = 0; i < 60; i++) { const x = (rnd(i + 5) - .5) * w, y = -.7 + rnd(i + 80) * 1.1; disc(q, x, y, .8, .42, ['#2f5f4c', '#3f7a55', '#5c985a'][i % 3]); } // üstteki dallar
    fp(q, `M${-w / 2},6.7 C-7,6.4 -3,6.75 0,6.55 C4,6.35 7,6.7 ${w / 2},6.5 L${w / 2},11 L${-w / 2},11Z`, lg(q, 0, 6.4, 0, 9.2, '#a9b866', '#6b9a58', '#2f6450'), INK, .05);
    for (const [x, y, r, s] of [[-8.8, 7, .7, 3], [-4.4, 6.85, .45, 8], [6.5, 6.9, .6, 21], [10.4, 7.05, .8, 33]]) bush(q, x, y, r, s, s % 2 ? ['#8c4a1e', '#c4702a', '#f0a84a'] : MOSS, '#e8554e');
    for (let i = 0; i < 170; i++) { const x = (rnd(i) - .5) * w, y = 6.85 + rnd(i + 40) * 2, l = .12 + rnd(i + 7) * .22; line(q, [[x, y], [x + (rnd(i + 2) - .4) * .16, y - l]], i % 3 ? 'rgba(44,92,62,.7)' : 'rgba(226,226,140,.7)', .035); }
    for (let i = 0; i < 90; i++) { q.save(); q.translate((rnd(i + 14) - .5) * w, 7 + rnd(i + 50) * 2); q.rotate(rnd(i) * 6); q.scale(1, .55); disc(q, 0, 0, .12, .06, ['#d9843a', '#c25a30', '#e8b84c'][i % 3]); q.restore(); }
  }],
});
const woodBack = (g, W, t, cam) => {
  deep(g, cam, .05, () => plate(g, W, 'firstSky')); deep(g, cam, .15, () => { g.translate(t * .15, 0); plate(g, W, 'firstClouds'); }); deep(g, cam, .5, () => plate(g, W, 'woodFar'));
  lit(g, () => { for (let i = 0; i < 5; i++) { const x = -7 + i * 3.4 + Math.sin(t * .3 + i) * .2; poly(g, [[x, -1], [x + 1.1, -1], [x - 1.4, 9], [x - 3.8, 9]], `rgba(255,224,150,${.07 + .03 * Math.sin(t * .8 + i * 2)})`); } }); // ağaçlardan süzülen ışık
};
function filmLion(g, name, x, y, S, opts) { cel(g, name, [x - S * .75, y - S * 1.15, S * 1.5, S * 1.27], q => { q.translate(x, y); q.scale(S, S); q.translate(-.5, -.95); lionArt(q, opts); }, SUN); }
function lionSide(g, { t = 0, run = 0, air = 0, low = 0 }) { // yandan dişi aslan, sola bakar; ayaklar (0,0), boyu yaklaşık 2 birim
  const fur = '#e8b45e', back = '#c98a3e', ph = t * 15, bob = run * Math.abs(Math.sin(ph)) * .09, d = low * .36 - bob;
  const leg = (x, off, c) => { const a = air ? (x < 0 ? -1.05 : 1.05) + off * .12 : run * Math.sin(ph + off * 1.1 + (x < 0 ? 0 : 2.6)) * .8, L = .62 - low * .33, kx = x + Math.sin(a) * L * .5 + (x < 0 ? .03 : .1), ky = -.62 + d + Math.cos(a) * L * .5, fx = x + Math.sin(a) * L, fy = Math.min(-.03, -.62 + d + Math.cos(a) * L + .02); for (const [col, e] of [[LINE, .07], [c, 0]]) { line(g, [[x, -.66 + d], [kx, ky]], col, .24 + e); line(g, [[kx, ky], [fx, fy]], col, .14 + e); line(g, [[fx + .02, fy], [fx - .11, fy + .01]], col, .11 + e); } };
  const tail = [[.82, -.82 + d], [1.12, -.9 + d], [1.35, -1.1 + d + Math.sin(t * 9) * .08], [1.6, -1.08 + d + Math.sin(t * 9 + 1) * .12]]; line(g, tail, LINE, .13); line(g, tail, fur, .07); disc(g, ...tail[3], .11, .09, LINE); disc(g, ...tail[3], .08, .06, '#a8622a');
  leg(-.5, 1, back); leg(.66, 1, back);
  g.save(); g.translate(0, d); fp(g, 'M-.74,-.98 C-.4,-1.1 .2,-1 .56,-1.08 C.86,-1.12 .98,-.86 .9,-.62 C.8,-.4 .5,-.52 .2,-.46 C-.2,-.38 -.6,-.42 -.76,-.6Z', lg(g, 0, -1.1, 0, -.4, '#f8d58c', fur, back), LINE, .045); fp(g, 'M-.5,-.5 C-.2,-.42 .1,-.44 .34,-.5', null, '#fff0cc', .05); g.restore();
  leg(-.62, 0, fur); leg(.74, 0, fur);
  g.save(); g.translate(-.86, -1.04 + d + low * .12); g.rotate(-run * .05 + low * .1);
  disc(g, .12, -.24, .1, .11, LINE); disc(g, .12, -.24, .07, .08, back);
  fp(g, 'M.26,-.06 C.24,-.3 -.06,-.34 -.2,-.18 C-.36,-.14 -.46,-.04 -.44,.06 C-.4,.14 -.2,.16 -.08,.22 C.12,.28 .28,.16 .26,-.06Z', lg(g, 0, -.3, 0, .25, '#f8d58c', fur), LINE, .045); fp(g, 'M-.2,-.02 C-.32,-.06 -.44,0 -.43,.07 C-.36,.14 -.2,.14 -.1,.1Z', '#fff0cc');
  poly(g, [[-.45, -.03], [-.34, -.07], [-.36, .02]], '#5a2018'); if (air || run) { fp(g, 'M-.4,.08 L-.12,.1 C-.16,.24 -.32,.24 -.4,.08Z', '#5a1220', LINE, .03); poly(g, [[-.35, .085], [-.29, .09], [-.33, .16]], '#fff'); }
  disc(g, -.13, -.1, .055, .05, LINE); disc(g, -.135, -.1, .042, .038, '#ffe04a'); disc(g, -.145, -.1, .016, .03, '#1a0f14'); line(g, [[-.24, -.15], [-.06, -.19]], LINE, .035);
  disc(g, .2, -.2, .1, .11, LINE); disc(g, .2, -.2, .072, .082, fur); g.restore();
}
function sideCel(g, name, x, y, s, opts, flip = 1, turn = 0) { g.save(); g.translate(x, y); cel(g, name, [-2 * s, -1.9 * s, 4 * s, 2.3 * s], q => { q.rotate(turn); q.scale(s * flip, s); lionSide(q, opts); }, SUN); g.restore(); }
const PRIDE_SHOTS = [
  (g, W, t) => { // ormana varır; kral ve dişi aslanlar bekliyor
    const cam = { z: 1 + ease(t, 0, 3) * .07, fx: 0, fy: 6, x: mix(-.8, .5, ease(t, 0, 3)) }, x = mix(-8.4, -3.2, ease(t, -.6, 2.4));
    woodBack(g, W, t, cam);
    deep(g, cam, 1, () => { plate(g, W, 'woodLand'); filmLion(g, 'disi1', .9, 7.35, 2.2, { t, step: Math.sin(t * 3) * .4 }); filmLion(g, 'disi2', 6.2, 7.3, 2.1, { t: t + 1, step: Math.sin(t * 3 + 1) * .4 }); filmLion(g, 'kral', 3.6, 7.75, 3.7, { t, step: Math.sin(t * 2) * .3, king: true });
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.5, head: -.03, pose: t < 2.35 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, fierce: .3, worry: ease(t, 1.3, 2.1) * .8, lid: 1.15 } }, SUN, 7.9); });
    drift(g, W, t, 12, -1.6, ['#d9843a', '#c25a30', '#e8b84c']); motes(g, W, t, 18, '255,236,160', 1.6);
  },
  (g, W, t) => { // yakın plan: kral kükrer
    const roar = t > 3.2 && t < 5, j = roar ? Math.sin(t * 60) * .05 : 0, cam = { z: 1.04 + ease(t, 2.6, 5) * .16, fx: 0, fy: 4.4, x: j, y: j };
    woodBack(g, W, t, { ...cam, z: 1.5, y: -.4 });
    lit(g, () => { if (roar) for (let i = 0; i < 4; i++) { const p = ((t - 3.2) * 1.1 + i / 4) % 1; g.globalAlpha = (1 - p) * .5; g.beginPath(); g.arc(0, 4.3, 3 + p * 6, 0, 6.2832); g.strokeStyle = '#fff0c8'; g.lineWidth = .14; g.stroke(); } g.globalAlpha = 1; });
    deep(g, cam, 1, () => filmLion(g, 'kral', 0, 10.75, 9.3, { t, king: true, mad: t > 2.9, roar }));
    drift(g, W, t, 12, roar ? -7 : -2, ['#d9843a', '#c25a30', '#e8b84c']);
  },
  (g, W, t) => { // Emrah otlara dalar, sürü kükremenin olduğu yere koşar ve onu bulamaz
    const inside = ease(t, 5, 6), duck = ease(t, 6, 6.35), cam = { z: 1.04, fx: 0, fy: 6, x: 0 }, x = mix(-5, 2.9, inside), peek = ease(t, 7.8, 8.2);
    woodBack(g, W, t, cam);
    deep(g, cam, 1, () => { plate(g, W, 'woodLand');
      for (const [i, from, to, s] of [[0, 10, -3.1, 1.25], [1, 12.6, -5.7, 1.1]]) { const a = Math.min(1, Math.max(0, (t - 6 - i * .15) / 1.4)); if (a > 0) { const p = 1 - (1 - a) ** 1.4, go = a < 1; sideCel(g, 'kosan' + i, mix(from, to, p), 7.45 + i * .2, s, { t: t + i, run: go ? 1 : 0 }, go || Math.sin(t * 2.2 + i * 2) > 0 ? 1 : -1); if (!go) { g.save(); g.translate(to, 5.15 + i * .35); g.scale(1.5, 1.5); balloon(g, '?', (t - 7.5) * 3); g.restore(); } } }
      blades(g, 1.1, 7.5, 3.7, 1.9, 34, t, 3);
      actorCel(g, 'emrah', x, 7.9 + duck * (.85 - peek * .2), 3.7, emrahCel, { t, flow: -.4 + duck * .3, head: duck * .05, pose: inside < 1 ? stride(t * 12, 30, 16, .24) : EM.crouch, face: { ...CALM, look: duck > .5 ? -1 : 1, worry: .7 - peek * .5, smile: peek * .8, lid: 1.15 } }, SUN);
      blades(g, .9, 8.15, 4.1, 1.55, 44, t, 8); });
    motes(g, W, t, 18, '255,236,160', 1.6);
  },
  (g, W, t) => { // dişi aslan yere siner, atlar; Emrah eğilip altından kurtulur
    const low = ease(t, 8.9, 9.3), p = (t - 10) / 1, cam = { z: 1.04, fx: 0, fy: 6, x: 0 };
    woodBack(g, W, t, cam);
    deep(g, cam, 1, () => { plate(g, W, 'woodLand');
      if (p > 1.2) filmLion(g, 'kral', 5, 7.5, 3, { t, step: Math.sin(t * 2) * .3, king: true });
      const down = t > 9.7 && t < 10.75;
      actorCel(g, 'emrah', -2, 7.9 + ease(t, 9.75, 10) * (1 - ease(t, 10.7, 11)) * .55, 3.7, emrahCel, { t, flow: -.3 - (down ? .4 : 0), head: down ? .15 : 0, pose: track(t, [[8.6, EM.stand], [9.65, EM.stand], [9.95, EM.crouch], [10.7, EM.crouch], [11.1, EM.open]], settle), face: { ...CALM, look: p < .5 ? 1 : p < 1.4 ? -.8 : .6, worry: p > 1.2 ? 0 : .8, smile: p > 1.2 ? 1 : 0, open: down ? .5 : p > 1.2 ? .25 : 0, lid: 1.15 } }, SUN, 7.9);
      if (p <= 0) { sideCel(g, 'atlayan', 4.2 + (t > 9.4 ? Math.sin(t * 50) * .03 : 0), 7.8, 1.5, { t, low }); if (t > 9.1) alertMark(g, 2.9, 5.1, 1.4); }
      else if (p < 1.25) sideCel(g, 'atlayan', mix(4.2, -9.6, p), 7.8 - Math.sin(Math.min(1, p * .92 + .02) * 3.14) * 4, 1.5, { t, air: 1 }, 1, mix(.35, -.35, p)); });
    drift(g, W, t, 14, -4, ['#d9843a', '#c25a30', '#e8b84c']);
  },
];
const cinePride = film('orman', 12, [2.6, 5, 8.5], [.2, .14, .18], PRIDE_SHOTS, [...SKY, 'woodFar', 'woodLand']);
STAGE_FILMS.stage5 = { dur: Infinity, end: 12, draw: cinePride, at: [0, 2.6, 5, 8.5], song: () => songTale(41, [[3.2, 0, 2.4, 'lion', .8], [3.2, 0, .6, 'drum', .8], [5.1, 1100, .5, 'breath', .25], ...Array.from({ length: 8 }, (_, i) => [6.05 + i * .17, 0, .1, 'drum', .35]), [9.1, 560, .6, 'roar', .3], [10, 1000, .8, 'breath', .5]]) };

'use strict';
/* 3. bölüm, Büyük balık küçük balığı yutar: gölet, yüzen Emrah, piranalar ve onları yutup büyüyen dev balık */

const isSand = (x, y) => !!level.sand?.includes(key(x, y)); // balık kuma çıkamaz
const swims = () => !!level.sand && !isSand(Math.round(player.x), Math.round(player.y));

/* ---------- Gölet; 1 birim bir kare ---------- */
function lakeGround(g) {
  g.fillStyle = lg(g, 0, 0, COLS, ROWS, '#58bcc0', '#3c9db4', '#2f83a6'); g.fillRect(0, 0, COLS, ROWS);
  for (let i = 0; i < 46; i++) { const x = rnd(i) * COLS, y = rnd(i + 50) * ROWS, r = .7 + rnd(i + 90) * 1.5, c = ['150,235,220', '24,84,130', '110,210,215', '30,100,140'][i % 4]; disc(g, x, y, r, r * .7, rg(g, x, y, r, `rgba(${c},.34)`, `rgba(${c},0)`)); }
  for (let i = 0; i < 90; i++) { const x = 1 + rnd(i + 3) * (COLS - 2), y = 1 + rnd(i + 700) * (ROWS - 2), r = .04 + rnd(i + 9) * .07; disc(g, x, y, r, r * .7, i % 2 ? 'rgba(24,74,110,.3)' : 'rgba(210,240,220,.22)'); } // dipteki çakıllar
  for (let i = 0; i < 70; i++) { const x = 1 + rnd(i + 21) * (COLS - 2.4), y = 1.1 + rnd(i + 331) * (ROWS - 2.2), w = .14 + rnd(i) * .22; line(g, [[x, y], [x + w * .5, y - .05], [x + w, y]], 'rgba(225,255,250,.3)', .03); }
  // Kıyı: önce köpük, sonra kum ve çimen
  const rim = []; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!x || !y || x === COLS - 1 || y === ROWS - 1) rim.push([x, y]);
  const sand = level.sand.map(k => k.split(',').map(Number));
  for (const [m, c] of [[.17, 'rgba(235,255,250,.5)'], [.09, '#c2a86f'], [.02, '#ecd8a2']]) for (const [x, y] of [...rim, ...sand]) box(g, x - m, y - m, 1 + 2 * m, 1 + 2 * m, .3, c);
  for (const [x, y] of sand) for (let i = 0; i < 9; i++) disc(g, x + .1 + rnd(i + x * 9 + y) * .8, y + .1 + rnd(i + y * 7 + x + 30) * .8, .025, .018, i % 3 ? '#cdb67e' : '#fff3d0');
  for (const [x, y] of rim) { const s = x * 5 + y * 9; box(g, x - .02, y - .02, 1.04, 1.04, .1, '#5f9f57'); disc(g, x + .5, y + .5, .5, .4, s % 2 ? '#6fae60' : '#569350'); for (let i = 0; i < 6; i++) { const a = x + .1 + rnd(s + i) * .8, b = y + .35 + rnd(s + i + 40) * .6; line(g, [[a, b], [a + .03, b - .16]], i % 2 ? '#8cc26a' : '#3f7a48', .03); } if (rnd(s + 5) > .34) reeds(g, x + .2, y + .92, s); else rockAt(g, x, y, s); }
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (isWall(x, y)) { disc(g, x + .5, y + .74, .52, .3, 'rgba(230,255,250,.45)'); disc(g, x + .5, y + .74, .46, .25, 'rgba(24,74,110,.5)'); rockAt(g, x, y, x * 13 + y * 7, ['#2f4458', '#7f97a3', '#c4d6d6', '#5a7384', '#5f9a5a']); }
}
function reeds(g, x, y, s) { // saz ve kamışlar
  for (let i = 0; i < 6; i++) { const a = x + i * .11, h = .45 + rnd(s + i) * .35, k = (rnd(s + i + 9) - .5) * .16; line(g, [[a, y], [a + k * .4, y - h * .5], [a + k, y - h]], i % 2 ? '#2f6b48' : '#4d8f4c', .055); if (i % 2) line(g, [[a + k, y - h + .02], [a + k, y - h + .17]], '#7a4526', .085); }
}
function lakeBack(g, w, h, t) {
  g.fillStyle = '#123848'; g.fillRect(0, 0, w, h); g.scale(t, t);
  for (let i = 0; i < 130; i++) { const x = rnd(i) * (w / t), y = rnd(i + 200) * (h / t); line(g, [[x, y], [x + .3, y - .06], [x + .6, y]], 'rgba(120,200,205,.16)', .05); }
  for (let i = 0; i < 34; i++) lily(g, rnd(i + 40) * (w / t), rnd(i + 300) * (h / t), .26 + rnd(i) * .2, i, ['#1b4d4a', '#235c50', '#2b6a55']);
}
function lily(g, x, y, r, s, [edge, low, hi] = ['#1f5a44', '#3b8a50', '#69b85e']) { // çentikli nilüfer yaprağı
  const a = rnd(s) * 6.28, cut = (q, c, dx = 0) => { g.beginPath(); g.moveTo(x, y + dx); g.ellipse(x, y + dx, q, q * .82, a, .3, 5.98); g.closePath(); g.fillStyle = c; g.fill(); };
  cut(r + .035, edge, .02); cut(r, low); cut(r * .8, hi); for (let i = 1; i < 6; i++) { const b = a + i; line(g, [[x, y], [x + Math.cos(b) * r * .7, y + Math.sin(b) * r * .56]], low, .025); }
}
function lakeBush(g, s) { // kırılabilenler: nilüfer öbeği ve sazlık
  disc(g, .5, .66, .48, .3, 'rgba(16,60,90,.4)');
  if (s === 1) { lily(g, .3, .76, .24, 4); lily(g, .72, .78, .22, 8); for (const k of [.1, .36, .56]) reeds(g, k - .02, .86, s * 9 + k * 50); return; }
  lily(g, .28, .34, .27, 2 + s); lily(g, .72, .36, .26, 5 + s); lily(g, .3, .72, .27, 9 + s); lily(g, .73, .73, .27, 12 + s);
  const c = s ? ['#b9742a', '#ffd45e', '#fff0a8'] : ['#a83a70', '#f27aa8', '#ffc6d8'];
  for (const [r, col] of [[.29, c[0]], [.26, c[1]]]) for (let i = 0; i < 8; i++) { const a = i * .785; poly(g, [[.5, .5], [.5 + Math.cos(a - .32) * r * .7, .5 + Math.sin(a - .32) * r * .6], [.5 + Math.cos(a) * r * 1.1, .5 + Math.sin(a) * r], [.5 + Math.cos(a + .32) * r * .7, .5 + Math.sin(a + .32) * r * .6]], col); }
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + .4; disc(g, .5 + Math.cos(a) * .09, .48 + Math.sin(a) * .08, .065, .055, c[2]); } disc(g, .5, .48, .06, .05, '#ffe07a');
}
function lakeLive(g) { // suyun üstünde gezinen ışıltılar
  for (let i = 0; i < 26; i++) {
    const p = (clock * .22 + rnd(i)) % 1, n = Math.floor(clock * .22 + rnd(i)), x = 1 + rnd(i * 3 + n) * (COLS - 2.5) + p * .5, y = 1.2 + rnd(i * 5 + n + 60) * (ROWS - 2.4);
    if (isWall(Math.floor(x), Math.floor(y)) || isSand(Math.floor(x), Math.floor(y)) || isSand(Math.floor(x + .4), Math.floor(y))) continue;
    g.globalAlpha = Math.sin(p * 3.14) * .55; line(g, [[x, y], [x + .13, y - .05], [x + .26, y], [x + .39, y - .05]], '#eafffb', .035);
  }
  g.globalAlpha = 1;
}
LANDS.lake = { ground: lakeGround, back: lakeBack, bush: lakeBush, live: lakeLive, glow: '214,255,250,.3', dust: '#69b85e' };

function drawSwimmer(g) { // göğsüne kadar suda, kulaç atar
  const p = player, k = clock * (p.moving ? 9 : 3), side = p.dx || 0;
  for (let i = 0; i < 2; i++) { const q = (clock * .8 + i * .5) % 1; g.strokeStyle = `rgba(235,255,250,${(1 - q) * .6})`; g.lineWidth = .04; g.beginPath(); g.ellipse(.5, .74, .3 + q * .26, .13 + q * .13, 0, 0, 6.2832); g.stroke(); }
  if (p.moving) for (let i = 1; i < 4; i++) disc(g, .5 - p.dx * i * .2 + Math.sin(k + i * 2) * .06, .74 - p.dy * i * .18, .1 - i * .018, .06 - i * .01, 'rgba(240,255,252,.6)');
  g.save(); g.beginPath(); g.rect(-.5, -1, 2, 1.76); g.clip(); g.translate(0, .15 + Math.sin(k * .5) * .02); hero(g, { dx: p.dx, dy: p.dy, step: 0, t: clock }); g.restore();
  for (const s of [-1, 1]) { // kollar
    const a = Math.sin(k + (s > 0 ? 3.14 : 0)), x = .5 + s * .31 + side * a * .13, y = .67 - Math.max(0, a) * .2 + p.dy * a * .07;
    line(g, [[.5 + s * .19, .68], [x, y]], '#33436b', .11); disc(g, x, y, .065, .065, '#e6b58c'); if (a < -.2) disc(g, x, .74, .12, .045, 'rgba(240,255,252,.7)');
  }
  gear(g, .5 - .33 * (side || 1), .6, .5 + .3 * (side || 1), .58, side || 1, clock); // suda da elinden bırakmaz
  disc(g, .5, .78, .3, .055, 'rgba(120,215,215,.85)'); disc(g, .5, .775, .24, .03, 'rgba(240,255,252,.6)');
}

/* ---------- Balıklar: hizaya gelince ağzını açar, sonra atılır ---------- */
const fishHits = (b, x, y) => Math.hypot(b.x - x, b.y - y) < .56 + (b.type === 'big' ? .08 + (b.fed || 0) * .04 : 0);
function stepFish(b, kind, dt, free) { // true: bu adımı balık kendisi yönetti
  if (b.hiss > 0) {
    if ((b.hiss -= dt) > 0) return true;
    b.dash = kind.leap; b.angry = true; splash(.16);
  }
  if (b.angry) {
    if (b.dash > 0 && free(b.fx + b.dx, b.fy + b.dy)) { b.dash--; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy; return true; }
    b.angry = false; b.rest = kind.rest;
  }
  if (b.rest > 0 || player.safe > 0 || !swims()) return false;
  const aim = sight(b);
  if (!aim || Math.hypot(player.x - b.x, player.y - b.y) > kind.sees || !free(b.fx + aim[0], b.fy + aim[1])) return false;
  [b.dx, b.dy] = aim; b.hiss = kind.hiss;
  if (b.type === 'big') tone(70, 150, kind.hiss, 'sawtooth', .16); else for (let i = 0; i < 5; i++) tone(900, 300, .05, 'square', .05, i * .13); // diş takırtısı
  return true;
}
function preyWay(b, kind, ways) { // dev balık küçük balıkların, hepsi de ara sıra yüzen Emrah'ın peşine düşer
  const far = o => ([dx, dy]) => Math.hypot(o.x - b.fx - dx, o.y - b.fy - dy), to = o => [...ways].sort((p, q) => far(o)(p) - far(o)(q))[0], r = Math.random();
  if (swims() && player.safe <= 0 && r < kind.smell) return to(player);
  if (b.type !== 'big' || b.full > 0 || r < .5) return null;
  const small = foes.filter(o => o.type === 'piranha').sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0];
  return small ? to(small) : null;
}
let pulse = 0;
function lakeStep(dt) {
  let near = 9;
  for (const b of foes) {
    b.a = turnTo(b.a ?? 0, Math.atan2(b.dy, b.dx), dt * 10);
    b.gulp = Math.max(0, (b.gulp || 0) - dt);
    if (b.type !== 'big') continue;
    near = Math.hypot(b.x - player.x, b.y - player.y);
    b.full = (b.full ?? (conf.hard ? 22 : 14)) - dt;
    if (b.full > 0) continue;
    const small = foes.find(o => o.type === 'piranha' && Math.hypot(o.x - b.x, o.y - b.y) < .85);
    if (!small) continue;
    foes = foes.filter(o => o !== small); // yutar, büyür ve bir can kazanır
    Object.assign(b, { fed: (b.fed || 0) + 1, hp: Math.min(4, b.hp + 1), full: conf.hard ? 24 : 16, gulp: .7, rest: 1.5 });
    burst(small.x, small.y, '#eafffb', 14); tone(260, 60, .22, 'sine', .22); tone(420, 700, .12, 'sine', .12, .24);
    break;
  }
  if ((pulse -= dt) > 0) return; // dev balık yaklaştıkça sıklaşan kalın vuruş
  if (near > 7) { pulse = .3; return; }
  const p = 1 - near / 7; tone(58, 44, .2, 'triangle', .06 + p * .2); pulse = 1.5 - p * 1.1;
}
const splash = v => { hissSound(v, .35, 0); };

function drawPiranha(g, b) {
  const t = clock * (b.angry ? 26 : 11) + b.hue, open = b.hiss > 0 ? .5 + Math.sin(clock * 34) * .5 : b.angry ? 1 : .15, w = Math.sin(t) * .09;
  wake(g, b, .3);
  g.save(); g.translate(.5, .54); g.rotate(b.a || 0); g.scale(1.12, 1.12);
  poly(g, [[-.22, 0], [-.46, -.19 + w], [-.39, w], [-.46, .19 + w]], '#7a1f2c'); poly(g, [[-.24, 0], [-.42, -.13 + w], [-.37, w], [-.42, .13 + w]], '#e8554e');
  for (const s of [-1, 1]) poly(g, [[.02, s * .14], [-.14, s * .33], [-.17, s * .13]], '#c93c40');
  disc(g, 0, 0, .335, .215, '#1f3a4c'); disc(g, 0, 0, .295, .175, '#4b7f93'); disc(g, -.03, 0, .22, .07, '#8fc3c9'); for (let i = 0; i < 4; i++) disc(g, -.17 + i * .09, i % 2 ? .06 : -.06, .022, .022, '#1f3a4c');
  jaws(g, .2, .15, open, '#e8554e', 4);
  for (const s of [-1, 1]) { disc(g, .13, s * .13, .062, .058, '#ffe04a'); disc(g, .15, s * .13, .026, .036, '#150f1e'); line(g, [[.05, s * .2], [.19, s * .15]], '#1f3a4c', .035); }
  g.restore(); if (b.hiss > 0) warnMark(g);
}
function jaws(g, x, r, open, gum, n) { // önde açılan dişli ağız
  const h = r * (.35 + open * .75), d = r * 1.25;
  poly(g, [[x - r * .4, -h * .7], [x + d, -h], [x + d * .72, 0], [x + d, h], [x - r * .4, h * .7]], '#1f2436'); poly(g, [[x - r * .2, -h * .5], [x + d * .8, -h * .75], [x + d * .55, 0], [x + d * .8, h * .75], [x - r * .2, h * .5]], '#8c1f34');
  for (const s of [-1, 1]) { line(g, [[x - r * .3, s * h * .72], [x + d, s * h]], gum, r * .22); for (let i = 0; i < n; i++) { const a = x + d * (.12 + i * .8 / n), q = s * h * (.76 + i * .2 / n), e = d * .3 / n * 2; poly(g, [[a, q], [a + e, q + s * h * .04], [a + e * .5, q - s * h * .42]], '#fffdf2'); } }
}
function drawBig(g, b) {
  const s = 1.55 + (b.fed || 0) * .17 + (b.gulp > 0 ? Math.sin(b.gulp * 13) * .1 : 0), open = b.gulp > 0 ? 1 - b.gulp : b.hiss > 0 ? .7 + Math.sin(clock * 20) * .3 : b.angry ? 1 : .12, w = Math.sin(clock * (b.angry ? 16 : 5)) * .1;
  if (b.safe > 0 && Math.floor(clock * 12) % 2) g.globalAlpha = .45;
  wake(g, b, .5);
  g.save(); g.translate(.5, .52); g.rotate(b.a || 0); g.scale(s, s); g.translate(-.04, 0);
  for (const [k, c] of [[1.12, '#101f3c'], [.92, '#2d4f83']]) { // kuyruk ve yüzgeçler
    poly(g, [[-.28, -.05 * k], [-.44, -.03 + w], [-.62, -.24 * k + w], [-.55, w], [-.62, .24 * k + w], [-.44, .03 + w], [-.28, .05 * k]], c);
    for (const q of [-1, 1]) poly(g, [[.08, q * .16], [-.06, q * (.4 * k + w * .3 * q)], [-.17, q * .34 * k], [-.1, q * .14]], c);
  }
  disc(g, 0, 0, .4, .245, '#101f3c'); disc(g, 0, 0, .365, .21, '#35609a'); disc(g, -.06, 0, .27, .11, '#5d90c4');
  for (let i = 0; i < 9; i++) disc(g, -.27 + i * .055, (i % 3 - 1) * .115, .02, .018, 'rgba(225,245,255,.75)'); poly(g, [[.02, 0], [-.12, -.035], [-.24, w * .3], [-.12, .035]], '#1c3560');
  jaws(g, .22, .175, open, '#9fc6e6', 5);
  for (const q of [-1, 1]) { disc(g, .13, q * .155, .052, .05, '#fffbe8'); disc(g, .145, q * .155, .024, .034, b.angry || b.hiss > 0 ? '#e0304e' : '#150f1e'); line(g, [[.05, q * .21], [.2, q * .185]], '#101f3c', .035); }
  g.restore(); g.globalAlpha = 1;
  for (let i = 0; i < b.hp; i++) disc(g, .5 + (i - (b.hp - 1) / 2) * .2, -.3, .07, .07, '#ff5f80'); // kalan canı
  if (b.hiss > 0) warnMark(g);
}
function wake(g, b, r) { // gölge ve arkadaki köpük
  disc(g, .54, .66, r, r * .6, 'rgba(14,50,86,.3)');
  for (let i = 1; i < (b.angry ? 5 : 3); i++) disc(g, .5 - b.dx * i * .26 + Math.sin(clock * 9 + i) * .05, .54 - b.dy * i * .26, r * (.36 - i * .05), r * (.26 - i * .035), `rgba(240,255,252,${b.angry ? .6 : .28})`);
}

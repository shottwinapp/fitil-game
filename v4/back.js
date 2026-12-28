'use strict';
/* Ortak parçalar: çam, saray kulesi, harabe, ışık lekeleri */
const baked = new Map(); // boyanmış katmanlar
let bakedFor = '';
function pine(q, x, y, h, c) {
  for (let i = 0; i < 4; i++) { const w = h * (.13 + i * .055), ty = y - h + i * h * .2; poly(q, [[x, ty], [x + w, ty + h * .34], [x + w * .3, ty + h * .3], [x - w * .3, ty + h * .3], [x - w, ty + h * .34]], c); }
  q.fillStyle = c; q.fillRect(x - h * .02, y - h * .14, h * .04, h * .16);
}
function spire(q, x, base, w, h, roof, sharp) { // sharp: ejderhanın sivri kızıl çatısı; yoksa sarayın yeşil kubbesi
  fp(q, `M${x - w},${base} L${x - w * .86},${base - h} L${x + w * .86},${base - h} L${x + w},${base}Z`, lg(q, x - w, 0, x + w, 0, '#f0bfae', '#a87a9c', '#5d4480', '#3d2d62'));
  for (let i = 1; i < h / .55; i++) line(q, [[x - w * .9, base - i * .55], [x + w * .9, base - i * .55]], 'rgba(60,35,85,.28)', .022);
  q.fillStyle = '#ffd98c';
  const wins = Math.floor(h / .62);
  for (let i = 0; i < wins; i++) for (const k of w > .4 ? [-.42, .22] : [-.12]) {
    const wx = x + k * w, wy = base - h + .32 + i * .62;
    if (rnd(i * 7 + x * 13 + k) > .2) { box(q, wx, wy, w * .2 + .035, .24, .05, '#ffdf98'); disc(q, wx + .08, wy + .12, .3, .3, rg(q, wx + .08, wy + .12, .3, 'rgba(255,190,90,.4)', 'rgba(255,170,70,0)')); }
  }
  box(q, x - w * 1.12, base - h - .1, w * 2.24, .15, .04, '#ffd9a8');
  const y = base - h - .1, rh = w * roof;
  if (sharp) fp(q, `M${x - w * 1.2},${y} Q${x - w * .35},${y - rh * .4} ${x},${y - rh} Q${x + w * .35},${y - rh * .4} ${x + w * 1.2},${y}Z`, lg(q, x - w, 0, x + w, 0, '#e8707a', '#9a2f55', '#43183f'), INK, .05);
  else fp(q, `M${x - w * 1.08},${y} C${x - w * 1.25},${y - rh * .5} ${x - w * .3},${y - rh * .62} ${x},${y - rh} C${x + w * .3},${y - rh * .62} ${x + w * 1.25},${y - rh * .5} ${x + w * 1.08},${y}Z`, lg(q, x - w, 0, x + w, 0, '#8df0dc', '#2a9c9a', '#134a66'));
  line(q, [[x, y - rh], [x, y - rh - .34]], '#ffd766', .035); disc(q, x, y - rh - .34, .065, .065, '#fff0b8');
}

// Ejderhanın şatosu: filmde ve haritada aynı çizim. Hücrenin eşiği (7.05, 3.86), zemin 7.45
function keep(q) {
  fp(q, 'M3.5,8.2 C3.8,7.5 4.3,7.3 5,7.3 L8.6,7.3 C9.4,7.3 9.9,7.6 10.1,8.2Z', lg(q, 4, 7, 9, 8, '#a08a8c', '#5e4a70', '#33264e'));
  const wall = (x0, y0, x1, y1) => { fp(q, `M${x0},${y1} L${x0 + .06},${y0} L${x1 - .06},${y0} L${x1},${y1}Z`, lg(q, x0, 0, x1, 0, '#c398a6', '#80608c', '#46335f'), INK, .06); for (let i = 0; i < (y1 - y0) * (x1 - x0) * 5; i++) box(q, mix(x0 + .1, x1 - .3, rnd(i + x0)), mix(y0 + .05, y1 - .15, rnd(i + 30 + y0)), .24, .1, .02, i % 2 ? 'rgba(255,220,210,.13)' : 'rgba(40,20,60,.2)'); };
  const teeth = (x0, x1, y) => { for (let x = x0; x < x1 - .1; x += .32) box(q, x, y - .17, .19, .2, .02, lg(q, x0, 0, x1, 0, '#d6abb2', '#6f5280')); box(q, x0 - .06, y, x1 - x0 + .12, .11, .02, lg(q, x0, 0, x1, 0, '#e6bfbe', '#7d5f90')); };
  // Yan kuleler, gövde, tepedeki esir kulesi
  spire(q, 4.5, 7.4, .42, 3.7, 3.7, true); spire(q, 8.95, 7.4, .42, 3.7, 3.7, true);
  wall(6.35, 2.35, 7.75, 4); teeth(6.3, 7.8, 2.33);
  wall(4.75, 3.95, 8.65, 7.45); teeth(4.7, 8.7, 3.93);
  for (let f = 0; f < 3; f++) { // üç katın içi görünür
    const y = 7.22 - f * 1.15;
    box(q, 4.92, y - .84, 3.56, .84, .1, INK); box(q, 4.96, y - .8, 3.48, .78, .08, lg(q, 0, y - .8, 0, y, ...[['#5a3a5e', '#a8705e'], ['#3f3a6e', '#8a6a94'], ['#5a2440', '#d0603c']][f]));
    for (const x of [5.75, 6.7, 7.65]) { fp(q, `M${x - .14},${y - .3} L${x - .14},${y - .55} Q${x},${y - .75} ${x + .14},${y - .55} L${x + .14},${y - .3}Z`, ['#ffd98a', '#a8c8f0', '#ff9a4a'][f]); disc(q, x, y - .5, .5, .4, rg(q, x, y - .5, .5, ['rgba(255,200,110,.35)', 'rgba(150,190,255,.3)', 'rgba(255,120,50,.4)'][f], 'rgba(255,190,90,0)')); }
    box(q, 4.96, y - .06, 3.48, .06, .01, 'rgba(255,226,190,.4)');
  }
  fp(q, 'M6.62,3.86 L6.62,3 Q7.05,2.42 7.48,3 L7.48,3.86Z', '#2a1838', '#F6C667', .06); disc(q, 7.05, 3.4, .5, .5, rg(q, 7.05, 3.4, .5, 'rgba(255,196,120,.5)', 'rgba(255,170,90,0)'));
  for (const x of [6.36, 7.74]) { line(q, [[x, 2.2], [x, 1.7]], '#4a2f5c', .05); fp(q, `M${x},1.72 q.24,-.06 .4,.06 q-.18,.08 -.4,.16Z`, '#d2505a'); }
  fp(q, 'M4.35,7.45 L4.35,6.95 L4.72,6.95 L4.72,7.45Z', '#4a2f5c');
}

// Şatonun tırmanılan kulesi, yakından: taban (0,0), kat yüksekliği 100
function ruin(q) {
  for (let f = 2; f >= 0; f--) {
    const w = 76 - f * 13, b = -f * 100, tint = ['255,205,120', '150,200,255', '255,130,60'][f];
    fp(q, `M${-w},${b} L${-w + 7},${b - 88} L${-w - 5},${b - 100} L${w + 5},${b - 100} L${w - 7},${b - 88} L${w},${b}Z`, lg(q, -w, 0, w, 0, '#c398a6', '#80608c', '#5a4274', '#38284f'), INK, 3);
    for (let r = 0; r < 8; r++) for (let i = 0; i < 8; i++) {
      const x = -w + 9 + (r % 2) * 9 + i * (2 * w - 20) / 8, k = rnd(f * 90 + r * 9 + i);
      if (x + 12 < w - 8) box(q, x, b - 12 - r * 10.6, 15, 8, 2, k > .55 ? 'rgba(255,190,190,.09)' : 'rgba(12,4,22,.24)');
    }
    for (const x of [-w * .5, 0, w * .5]) {
      disc(q, x, b - 44, 30, 34, rg(q, x, b - 44, 34, `rgba(${tint},.42)`, `rgba(${tint},0)`));
      fp(q, `M${x - 10},${b - 24} L${x - 10},${b - 50} Q${x},${b - 68} ${x + 10},${b - 50} L${x + 10},${b - 24}Z`, lg(q, 0, b - 62, 0, b - 24, `rgb(${tint})`, '#3d1a38'), INK, 3.4);
      line(q, [[x, b - 60], [x, b - 24]], INK, 2);
    }
    box(q, -w - 9, b - 104, 2 * w + 18, 9, 2, lg(q, -w, 0, w, 0, '#e6bfbe', '#7d5f90', '#46335f'));
    for (let i = 0; i < 9; i++) box(q, -w - 8 + i * (2 * w + 6) / 9, b - 113, 9, 11, 1, lg(q, -w, 0, w, 0, '#d6abb2', '#5a4274'));
  }
  // Tepedeki hücre
  fp(q, 'M-34,-304 L-31,-378 L-44,-386 L-20,-424 L-10,-410 L4,-446 L15,-416 L26,-426 L44,-386 L31,-378 L34,-304Z', lg(q, -36, 0, 36, 0, '#8d6a86', '#4a3158', '#1a0f28'), INK, 3);
  fp(q, 'M-17,-310 L-17,-352 Q0,-376 17,-352 L17,-310Z', '#150a1e', '#a8829a', 3);
}

const dots = new Map(); // renk -> hazır ışık lekesi
function dotOf(rgb) {
  if (!dots.has(rgb)) {
    const c = document.createElement('canvas'), q = c.getContext('2d');
    c.width = c.height = 64;
    const r = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.5, `rgba(${rgb},.3)`); r.addColorStop(1, `rgba(${rgb},0)`);
    q.fillStyle = r; q.fillRect(0, 0, 64, 64);
    dots.set(rgb, c);
  }
  return dots.get(rgb);
}
function motes(g, W, t, n, rgb, up) {
  const dot = dotOf(rgb);
  lit(g, () => {
    for (let i = 0; i < n; i++) {
      const p = (rnd(i) + t * (.05 + rnd(i + 3) * .09) * Math.abs(up)) % 1, x = (rnd(i + 11) - .5) * W + Math.sin(t * 1.3 + i) * .4, y = up > 0 ? 8.6 - p * 7 : p * 9;
      const r = .07 + rnd(i + 5) * .12; g.globalAlpha = Math.max(0, Math.sin(p * 3.14) * (.5 + .5 * Math.sin(t * 4 + i * 2)));
      if (g.globalAlpha > .02) g.drawImage(dot, x - r, y - r, r * 2, r * 2);
    }
  });
}
function halo(g, x, y, r, rgb, a) { lit(g, () => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(dotOf(rgb), x - r, y - r, r * 2, r * 2); }); }

function small(g, x, y, size, draw, opts, flip = 1) { g.save(); g.translate(x, y); g.scale(flip * size, size); g.translate(-.5, -.93); draw(g, opts); g.restore(); }
// Karanlıkta parlayan gözler
function eyes(g, x, y, s, t, c) { if (Math.sin(t * 1.7 + x * 3) > -.85) for (const k of [-1, 1]) { halo(g, x + k * s, y, s * 2, c, .6); disc(g, x + k * s, y, s * .42, s * .26, '#fff4c0'); } }


'use strict';
/* Ortak parçalar: çam, saray kulesi, harabe, ışık lekeleri */
const baked = new Map(); // boyanmış katmanlar
let bakedFor = '';
function pine(q, x, y, h, c) {
  for (let i = 0; i < 4; i++) { const w = h * (.13 + i * .055), ty = y - h + i * h * .2; poly(q, [[x, ty], [x + w, ty + h * .34], [x + w * .3, ty + h * .3], [x - w * .3, ty + h * .3], [x - w, ty + h * .34]], c); }
  q.fillStyle = c; q.fillRect(x - h * .02, y - h * .14, h * .04, h * .16);
}
function spire(q, x, base, w, h, roof) {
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
  fp(q, `M${x - w * 1.08},${y} C${x - w * 1.25},${y - rh * .5} ${x - w * .3},${y - rh * .62} ${x},${y - rh} C${x + w * .3},${y - rh * .62} ${x + w * 1.25},${y - rh * .5} ${x + w * 1.08},${y}Z`, lg(q, x - w, 0, x + w, 0, '#8df0dc', '#2a9c9a', '#134a66'));
  line(q, [[x, y - rh], [x, y - rh - .34]], '#ffd766', .035); disc(q, x, y - rh - .34, .065, .065, '#fff0b8');
}

// Üç katlı harabe: taban (0,0), kat yüksekliği 100
function ruin(q) {
  for (let f = 2; f >= 0; f--) {
    const w = 76 - f * 13, b = -f * 100, tint = ['255,120,200', '110,205,255', '255,130,60'][f];
    fp(q, `M${-w},${b} L${-w + 7},${b - 88} L${-w - 5},${b - 100} L${w + 5},${b - 100} L${w - 7},${b - 88} L${w},${b}Z`, lg(q, -w, 0, w, 0, '#8d6a86', '#54395f', '#2d1c3c', '#1a0f28'), INK, 3);
    for (let r = 0; r < 8; r++) for (let i = 0; i < 8; i++) {
      const x = -w + 9 + (r % 2) * 9 + i * (2 * w - 20) / 8, k = rnd(f * 90 + r * 9 + i);
      if (x + 12 < w - 8) box(q, x, b - 12 - r * 10.6, 15, 8, 2, k > .55 ? 'rgba(255,190,190,.09)' : 'rgba(12,4,22,.24)');
    }
    for (const x of [-w * .5, 0, w * .5]) {
      disc(q, x, b - 44, 30, 34, rg(q, x, b - 44, 34, `rgba(${tint},.42)`, `rgba(${tint},0)`));
      fp(q, `M${x - 10},${b - 24} L${x - 10},${b - 50} Q${x},${b - 68} ${x + 10},${b - 50} L${x + 10},${b - 24}Z`, lg(q, 0, b - 62, 0, b - 24, `rgb(${tint})`, '#3d1a38'), INK, 3.4);
      line(q, [[x, b - 60], [x, b - 24]], INK, 2);
    }
    box(q, -w - 9, b - 104, 2 * w + 18, 9, 2, lg(q, -w, 0, w, 0, '#a8829a', '#5a3d66', '#241630'));
    for (let i = 0; i < 9; i++) if (rnd(i + f * 11) > .35) box(q, -w - 8 + i * (2 * w + 6) / 9, b - 113, 9, 11, 1, lg(q, -w, 0, w, 0, '#8d6a86', '#2d1c3c'));
    fp(q, `M${w * .7},${b - 92} l-6,18 l7,8 l-9,20 M${-w * .75},${b - 10} l5,-20 l-6,-9`, null, INK, 2.6);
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


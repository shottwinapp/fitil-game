'use strict';
/* ---------- Arka planlar: bir kez çizilip saklanır ---------- */
const baked = new Map();
let bakedFor = '';
const LAYER_BOX = { tall: [13, 23.5, -21] }; // genişlik, yükseklik, üst kenar
// Sahnenin katmanlarını baştan hazırlar, öncekileri bellekten atar
function prepare(g, W, scene, names) {
  const id = scene + W.toFixed(1);
  if (bakedFor !== id) { baked.clear(); bakedFor = id; for (const n of names) layer(g, W, n); }
}
function layer(g, W, name, dx = 0, dy = 0) {
  const [bw, bh, top] = LAYER_BOX[name] || [W + 5, 12, -1.5];
  if (!baked.has(name)) {
    const m = g.getTransform(), px = Math.min(80, Math.hypot(m.a, m.b)), c = document.createElement('canvas');
    c.width = Math.ceil(bw * px); c.height = Math.ceil(bh * px);
    const q = c.getContext('2d');
    q.scale(px, px); q.translate(bw / 2, -top);
    BACK[name](q, bw);
    baked.set(name, c);
  }
  g.drawImage(baked.get(name), -bw / 2 + dx, top + dy, bw, bh);
}

function softCloud(q, x, y, s, light, dark, seed) {
  for (const [c, oy, k] of [[dark, .22, 1], [light, -.08, .8]])
    for (let i = 0; i < 16; i++) {
      const p = i / 15 - .5, r = s * (.34 + rnd(seed + i) * .3) * (1.25 - Math.abs(p) * 1.7) * k;
      if (r <= 0) continue;
      const cx = x + p * s * 3.6, cy = y + oy * s - rnd(seed + i * 3) * s * .34;
      disc(q, cx, cy, r, r * .72, rg(q, cx, cy, r, `rgba(${c},.75)`, `rgba(${c},.4)`, `rgba(${c},0)`));
    }
}
function ridge(q, bw, y, amp, seed, top, bottom, rough = 1) {
  let d = `M${-bw / 2},11`;
  for (let x = -bw / 2; x <= bw / 2 + .2; x += .2)
    d += ` L${x.toFixed(2)},${(y - Math.abs(Math.sin(x * .42 + seed)) * amp - Math.abs(Math.sin(x * 1.27 + seed * 2)) * amp * .34 - rnd(Math.round(x * 5) + seed) * .09 * rough).toFixed(2)}`;
  fp(q, d + ` L${bw / 2 + .3},11Z`, lg(q, 0, y - amp * 1.4, 0, y + 1.6, top, bottom));
}
function pine(q, x, y, h, c) {
  for (let i = 0; i < 4; i++) { const w = h * (.13 + i * .055), ty = y - h + i * h * .2; poly(q, [[x, ty], [x + w, ty + h * .34], [x + w * .3, ty + h * .3], [x - w * .3, ty + h * .3], [x - w, ty + h * .34]], c); }
  q.fillStyle = c; q.fillRect(x - h * .02, y - h * .14, h * .04, h * .16);
}
function nightSky(q, bw, cs, starAlpha) {
  q.fillStyle = lg(q, 0, -1, 0, 7.4, ...cs); q.fillRect(-bw / 2, -1.5, bw, 12);
  for (let i = 0; i < 170; i++) {
    const r = .008 + rnd(i) ** 4 * .034, x = (rnd(i + 200) - .5) * bw, y = rnd(i + 400) * 5.6 - 1;
    q.globalAlpha = starAlpha * (.35 + rnd(i + 9) * .65); disc(q, x, y, r, r, i % 5 ? '#fff' : '#ffdfae');
  }
  q.globalAlpha = 1;
}
function moonAt(q, x, y, r, a, b, halo) {
  disc(q, x, y, r * 4, r * 4, rg(q, x, y, r * 4, `rgba(${halo},.5)`, `rgba(${halo},.13)`, `rgba(${halo},0)`));
  disc(q, x, y, r, r, rg(q, x - r * .3, y - r * .3, r * 1.5, a, b));
  for (let i = 0; i < 7; i++) { const A = rnd(i + 3) * 6.28, d = rnd(i + 8) * r * .7, c = r * (.07 + rnd(i) * .13); disc(q, x + Math.cos(A) * d, y + Math.sin(A) * d, c, c * .9, 'rgba(90,50,80,.15)'); }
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

const BACK = {
  dusk(q, bw) {
    nightSky(q, bw, ['#141040', '#3a2674', '#8d437f', '#ee8270', '#ffd09a'], .9);
    moonAt(q, 4.9, 1.9, .86, '#fffdf0', '#ffdcae', '255,214,170');
    softCloud(q, -6.5, 3.5, 1.5, '255,176,150', '122,58,120', 1); softCloud(q, 1.6, 4.3, 1.2, '255,196,160', '142,66,120', 20); softCloud(q, 8.2, 3.9, 1.6, '255,170,150', '112,54,116', 40);
    ridge(q, bw, 6.1, 1.5, 1.3, '#9a5a94', '#d98390'); ridge(q, bw, 6.7, 1.1, 4.2, '#6b3f80', '#a86092');
  },
  palace(q, bw) {
    fp(q, 'M-12,11 L-12,8.2 C-7,7.7 -6,6.9 -3.7,6.4 L2.5,6.2 C3.8,6.7 4.2,7.6 6,7.9 L13,8.5 L13,11Z', lg(q, 0, 6.2, 0, 9.5, '#6a4076', '#2b1a48'));
    for (const [x, b, w, h, r] of [[-3.1, 6.6, .3, 1.7, 3], [1.9, 6.5, .32, 2, 3], [-2, 6.6, .4, 2.6, 2.6], [.95, 6.6, .42, 2.9, 2.6], [-.5, 6.7, .74, 3.3, 2]]) spire(q, x, b, w, h, r);
    fp(q, 'M-3.5,6.7 L-3.5,5.5 L2.4,5.5 L2.4,6.7Z', lg(q, -3.5, 0, 2.4, 0, '#d9a2a4', '#7a5590', '#46336c'));
    for (let i = 0; i < 12; i++) q.clearRect && box(q, -3.5 + i * .5, 5.36, .26, .2, .03, '#b98aa2');
    for (let i = 0; i < 8; i++) box(q, -3.15 + i * .7, 5.85, .2, .4, .1, '#ffd98c');
    box(q, -.78, 5.86, .5, .86, .24, '#ffe9b0');
    for (let i = 0; i < 46; i++) { const x = (rnd(i + 60) - .5) * bw; pine(q, x, 8.4 + rnd(i) * .5 - (Math.abs(x) < 4 ? .7 : 0), .8 + rnd(i + 2) * .8, i % 2 ? '#2b1a48' : '#3a2458'); }
  },
  near(q, bw) {
    for (let i = 0; i < 30; i++) { const x = (i / 29 - .5) * bw; pine(q, x, 10, 1.4 + Math.abs(x) * .17 + rnd(i + 5) * .8, '#150c2c'); }
  },
  terrace(q, bw) {
    // Mermer zemin
    q.fillStyle = lg(q, 0, 7, 0, 10, '#8a6a9c', '#4a3468', '#281a44'); q.fillRect(-bw / 2, 7, bw, 4);
    for (let i = -16; i <= 16; i++) line(q, [[i * .75, 7], [i * 2, 10.5]], 'rgba(35,18,60,.5)', .03);
    for (const y of [7.25, 7.65, 8.3, 9.2]) line(q, [[-bw / 2, y], [bw / 2, y]], 'rgba(35,18,60,.5)', .03);
    disc(q, 0, 7.9, 6, .8, rg(q, 0, 7.9, 6, 'rgba(255,200,150,.35)', 'rgba(255,180,130,0)'));
    // Korkuluk
    for (let x = -Math.ceil(bw / 2); x < bw / 2; x += .52) {
      const c = lg(q, x, 0, x + .3, 0, '#f0c8b8', '#9a7098', '#523c74');
      fp(q, `M${x + .07},7 L${x + .1},6.86 C${x - .06},6.62 ${x + .06},6.4 ${x + .1},6.2 L${x + .22},6.2 C${x + .26},6.4 ${x + .38},6.62 ${x + .22},6.86 L${x + .25},7Z`, c);
    }
    box(q, -bw / 2, 5.98, bw, .24, .05, lg(q, 0, 5.98, 0, 6.22, '#ffe2cc', '#8a648e')); box(q, -bw / 2, 6.93, bw, .16, .03, lg(q, 0, 6.93, 0, 7.09, '#e0b2b0', '#5d4480'));
    for (const x of [-6.6, 6.6]) {
      box(q, x - .3, 5.6, .6, 1.5, .05, lg(q, x - .3, 0, x + .3, 0, '#f5cfbc', '#8a648e', '#463264'));
      disc(q, x, 5.1, 1.5, 1.5, rg(q, x, 5.1, 1.5, 'rgba(255,205,110,.6)', 'rgba(255,160,60,0)'));
      box(q, x - .2, 4.86, .4, .6, .1, '#6b3f2a'); box(q, x - .14, 4.93, .28, .46, .07, '#ffe9a6'); poly(q, [[x - .28, 4.88], [x, 4.6], [x + .28, 4.88]], '#8c4d28');
    }
  },
  arch(q, bw) {
    // Ön planda sütunlar ve sarmaşık
    for (const s of [-1, 1]) {
      const x = s * (bw / 2 - 3.1), w = .62;
      q.fillStyle = lg(q, x - w, 0, x + w, 0, ...(s < 0 ? ['#1a1034', '#3d2a5c', '#8d5c84'] : ['#8d5c84', '#3d2a5c', '#1a1034'])); q.fillRect(x - w, -1.5, 2 * w, 12);
      for (let i = -2; i <= 2; i++) line(q, [[x + i * .23, 1.2], [x + i * .23, 10]], 'rgba(15,8,34,.4)', .05);
      box(q, x - w * 1.3, .72, w * 2.6, .42, .1, '#5a3d72'); box(q, x - w * 1.15, 1.14, w * 2.3, .16, .05, '#2b1c4a');
      q.fillStyle = '#150c2c'; q.fillRect(s < 0 ? -bw / 2 : x + w, -1.5, bw / 2 - Math.abs(x) - w, 12);
      for (let i = 0; i < 44; i++) {
        const y = i * .17 - .6, lx = x - s * (w * .8 + Math.sin(y * 1.8) * .28 + (rnd(i) - .5) * .3), a = rnd(i + 5) * 3;
        q.beginPath(); q.ellipse(lx, y, .15, .085, a, 0, 6.29); q.fillStyle = ['#1f5a55', '#2f7a62', '#164048'][i % 3]; q.fill();
        if (i % 7 === 3) { disc(q, lx, y, .09, .09, '#ff9fb4'); disc(q, lx, y, .035, .035, '#fff0b8'); }
      }
    }
  },
  storm(q, bw) {
    nightSky(q, bw, ['#05030e', '#1a0d2e', '#471a3c', '#7d2a34'], .15);
    moonAt(q, -5, 2.3, 1.05, '#ffb48a', '#b8352f', '230,70,50');
    for (let i = 0; i < 9; i++) softCloud(q, (i / 8 - .5) * bw, .2 + rnd(i) * 2.4, 1.7 + rnd(i + 2), i % 2 ? '88,48,88' : '66,36,78', '16,8,28', i * 17);
  },
  wastes(q, bw) {
    ridge(q, bw, 7, 1.4, 2.2, '#3f1d40', '#6b2a3c', 2); ridge(q, bw, 7.8, .8, 5, '#26122f', '#3d1a30', 2.4);
    const s = 1.42;
    q.save(); q.translate(3, 8.5); q.scale(s / 100, s / 100); ruin(q); q.restore();
    fp(q, `M${-bw / 2},11 L${-bw / 2},8.7 C-6,8.2 -2,8.8 1,8.25 L5.4,8.3 C7,8.8 9,8.5 ${bw / 2},8.8 L${bw / 2},11Z`, lg(q, 0, 8.2, 0, 10, '#2b1428', '#0b0612'));
    for (let i = 0; i < 7; i++) {
      const x = [-8.6, -6.4, -4.2, -1.6, 6.6, 8.3, 10][i], h = 1 + rnd(i) * 1.2, k = rnd(i + 3) - .5;
      line(q, [[x, 8.9], [x + k * .3, 8.7 - h * .6], [x + k, 8.7 - h]], '#12081a', .1);
      line(q, [[x + k * .3, 8.7 - h * .6], [x + k * .3 + .45, 8.6 - h]], '#12081a', .055); line(q, [[x + k * .15, 8.7 - h * .35], [x - .42, 8.6 - h * .75]], '#12081a', .055);
    }
  },
  cliff(q, bw) {
    ridge(q, bw, 7.2, 1.3, 3.1, '#5a2c5c', '#a8505a', 1.6);
    q.save(); q.translate(5.5, 7.3); q.scale(.0105, .0105); ruin(q); q.restore();
    ridge(q, bw, 8, .7, 6, '#371c44', '#6b3048', 1.4);
    softCloud(q, 4, 7.4, 1.4, '225,120,110', '110,50,84', 7); softCloud(q, 8.4, 7.7, 1.2, '225,120,110', '110,50,84', 27);
  },
  rock(q, bw) {
    fp(q, `M${-bw / 2},11 L${-bw / 2},7.9 L-7.6,8.05 L-5.4,7.75 L-3.4,7.85 L-1.4,7.7 L.3,7.95 L1.1,8.4 L.8,9 L1.6,9.6 L1.2,11Z`, lg(q, 0, 7.7, 0, 10, '#6b3a56', '#2b1534', '#100818'));
    for (let i = 0; i < 26; i++) { const x = -bw / 2 + rnd(i) * (bw / 2 + .4), y = 8.1 + rnd(i + 9) * 1.5; line(q, [[x, y], [x + .3 + rnd(i + 3) * .5, y + .12]], i % 3 ? 'rgba(12,5,20,.5)' : 'rgba(255,170,130,.25)', .035); }
    for (let i = 0; i < 40; i++) { const x = -bw / 2 + rnd(i + 70) * (bw / 2 + .2), l = .15 + rnd(i) * .3; line(q, [[x, 7.97], [x - .08, 7.95 - l]], '#231030', .035); }
  },
  vignette(q, bw) {
    const r = q.createRadialGradient(0, 4.5, 4, 0, 4.5, bw * .62);
    r.addColorStop(0, 'rgba(6,2,16,0)'); r.addColorStop(.6, 'rgba(6,2,16,.18)'); r.addColorStop(1, 'rgba(6,2,16,.8)');
    q.fillStyle = r; q.fillRect(-bw / 2, -1.5, bw, 12);
  },
};

// Üç katlı harabe: taban (0,0), kat yüksekliği 100
function ruin(q) {
  for (let f = 2; f >= 0; f--) {
    const w = 76 - f * 13, b = -f * 100, tint = ['255,120,200', '110,205,255', '255,130,60'][f];
    fp(q, `M${-w},${b} L${-w + 7},${b - 88} L${-w - 5},${b - 100} L${w + 5},${b - 100} L${w - 7},${b - 88} L${w},${b}Z`, lg(q, -w, 0, w, 0, '#8d6a86', '#54395f', '#2d1c3c', '#1a0f28'), '#12081c', 3);
    for (let r = 0; r < 8; r++) for (let i = 0; i < 8; i++) {
      const x = -w + 9 + (r % 2) * 9 + i * (2 * w - 20) / 8, k = rnd(f * 90 + r * 9 + i);
      if (x + 12 < w - 8) box(q, x, b - 12 - r * 10.6, 15, 8, 2, k > .55 ? 'rgba(255,190,190,.09)' : 'rgba(12,4,22,.24)');
    }
    for (const x of [-w * .5, 0, w * .5]) {
      disc(q, x, b - 44, 30, 34, rg(q, x, b - 44, 34, `rgba(${tint},.42)`, `rgba(${tint},0)`));
      fp(q, `M${x - 10},${b - 24} L${x - 10},${b - 50} Q${x},${b - 68} ${x + 10},${b - 50} L${x + 10},${b - 24}Z`, lg(q, 0, b - 62, 0, b - 24, `rgb(${tint})`, '#3d1a38'), '#12081c', 3.4);
      line(q, [[x, b - 60], [x, b - 24]], '#12081c', 2);
    }
    box(q, -w - 9, b - 104, 2 * w + 18, 9, 2, lg(q, -w, 0, w, 0, '#a8829a', '#5a3d66', '#241630'));
    for (let i = 0; i < 9; i++) if (rnd(i + f * 11) > .35) box(q, -w - 8 + i * (2 * w + 6) / 9, b - 113, 9, 11, 1, lg(q, -w, 0, w, 0, '#8d6a86', '#2d1c3c'));
    fp(q, `M${w * .7},${b - 92} l-6,18 l7,8 l-9,20 M${-w * .75},${b - 10} l5,-20 l-6,-9`, null, '#12081c', 2.6);
  }
  // Tepedeki hücre
  fp(q, 'M-34,-304 L-31,-378 L-44,-386 L-20,-424 L-10,-410 L4,-446 L15,-416 L26,-426 L44,-386 L31,-378 L34,-304Z', lg(q, -36, 0, 36, 0, '#8d6a86', '#4a3158', '#1a0f28'), '#12081c', 3);
  fp(q, 'M-17,-310 L-17,-352 Q0,-376 17,-352 L17,-310Z', '#150a1e', '#a8829a', 3);
}

function bolt(g, x, y, seed) {
  const pts = [[x, y]];
  for (let i = 1; i < 9; i++) pts.push([x + (rnd(seed + i) - .5) * 1.5, y + i * .62]);
  lit(g, () => { line(g, pts, 'rgba(255,150,130,.35)', .24); line(g, pts, '#fff2ea', .055); line(g, [pts[4], [pts[4][0] + .7, pts[4][1] + .6], [pts[4][0] + .9, pts[4][1] + 1.3]], '#ffd2c4', .035); });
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
function camera(g, zoom, x, y) { g.translate(x, y); g.scale(zoom, zoom); g.translate(-x, -y); }
function halo(g, x, y, r, rgb, a) { lit(g, () => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(dotOf(rgb), x - r, y - r, r * 2, r * 2); }); }


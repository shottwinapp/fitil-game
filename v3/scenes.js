'use strict';
/* ---------- Ek arka planlar ---------- */
function bricks(q, x0, y0, x1, y1, light) {
  for (let r = 0, y = y0; y < y1; y += .5, r++) for (let x = x0 - (r % 2) * .5, i = 0; x < x1; x += 1, i++)
    box(q, x + .03, y + .03, .94, .44, .06, rnd(r * 31 + i) > .5 ? `rgba(${light},.07)` : 'rgba(10,4,22,.22)');
}
Object.assign(BACK, {
  // Merdivenli kule, yakın plan; 1 kat = 4.2 birim, taban y=2
  tall(q) {
    q.save(); q.translate(0, 2); q.scale(.042, .042); ruin(q);
    for (let f = 0; f < 3; f++) {
      const w = 76 - f * 13, s = f % 2 ? -1 : 1;
      for (let k = 0; k <= 12; k++) {
        const x = s * mix(-w + 14, w - 14, k / 12), y = -f * 100 - 2 - k * 8.1;
        box(q, x - 6.5, y, 13, 6, 1, INK); box(q, x - 5.7, y + .7, 11.4, 4.4, .8, lg(q, 0, y, 0, y + 5, '#d8b0b4', '#6a4a72'));
      }
    }
    q.restore();
  },
  // Kule tepesindeki oda: pencereden şafak görünür
  chamber(q, bw) {
    q.fillStyle = lg(q, 0, -1, 0, 8, '#3a2550', '#5c3454', '#7d4450'); q.fillRect(-bw / 2, -1.5, bw, 12);
    bricks(q, -bw / 2, -1.5, bw / 2, 7.4, '255,205,185');
    const win = new Path2D('M-1.9,5.4 L-1.9,2.6 Q-1.9,.7 0,.7 Q1.9,.7 1.9,2.6 L1.9,5.4Z');
    q.save(); q.clip(win);
    q.fillStyle = lg(q, 0, .6, 0, 5.4, '#6a6ac0', '#f29a80', '#ffe0a0'); q.fillRect(-2, 0, 4, 6);
    disc(q, .3, 4.2, .75, .75, '#fffbe2'); softCloud(q, -.7, 2.6, .5, '255,225,205', '225,140,150', 3);
    ridge(q, 5, 5.3, .7, 2, '#a86a94', '#7a4a80');
    q.restore();
    q.strokeStyle = '#2a1738'; q.lineWidth = .26; q.stroke(win); q.strokeStyle = '#b98a94'; q.lineWidth = .1; q.stroke(win);
    lit(q, () => fp(q, 'M-1.8,1.2 L1.8,1.2 L5.6,9 L-4.2,9Z', lg(q, 0, 1, 0, 9, 'rgba(255,215,150,.3)', 'rgba(255,190,120,0)')));
    for (const s of [-1, 1]) {
      const x = s * 7;
      fp(q, `M${x - .1},3.4 L${x + .1},3.4 L${x + .06},4.5 L${x - .06},4.5Z`, '#2a1738'); disc(q, x, 3, 1.5, 1.5, rg(q, x, 3, 1.5, 'rgba(255,170,70,.65)', 'rgba(255,120,40,0)'));
      fp(q, `M${x - .2},3.4 C${x - .32},2.9 ${x - .02},2.8 ${x},2.3 C${x + .06},2.8 ${x + .32},2.9 ${x + .2},3.4Z`, lg(q, 0, 2.3, 0, 3.4, '#ff8a2b', '#ffe9a0'));
      q.fillStyle = lg(q, x + s * 2 - .5, 0, x + s * 2 + .5, 0, '#8d5c74', '#4a2c52', '#24132f'); q.fillRect(x + s * 2 - .5, -1.5, 1, 9.2);
    }
    q.fillStyle = lg(q, 0, 7.4, 0, 10, '#8a5a68', '#3a2040', '#1a0d24'); q.fillRect(-bw / 2, 7.4, bw, 4);
    for (let i = -14; i <= 14; i++) line(q, [[i * .9, 7.4], [i * 2, 10.5]], 'rgba(25,10,34,.45)', .03);
    for (const y of [7.7, 8.2, 9]) line(q, [[-bw / 2, y], [bw / 2, y]], 'rgba(25,10,34,.45)', .03);
    disc(q, .8, 8, 4.4, .5, rg(q, .8, 8, 4.4, 'rgba(255,215,150,.5)', 'rgba(255,190,120,0)'));
  },
  // Pınar'ın hücresi
  cell(q, bw) {
    q.fillStyle = lg(q, 0, -1, 0, 9, '#1c1236', '#3a2148', '#5a2f48'); q.fillRect(-bw / 2, -1.5, bw, 12);
    bricks(q, -bw / 2, -1.5, bw / 2, 8, '190,170,255');
    const win = new Path2D('M4.1,5 L4.1,2.8 Q4.1,1.4 5.5,1.4 Q6.9,1.4 6.9,2.8 L6.9,5Z');
    q.fillStyle = lg(q, 0, 1.4, 0, 5, '#2b2f78', '#a8567c'); q.fill(win); disc(q, 5.7, 2.6, .45, .45, '#fff3d4');
    q.strokeStyle = '#170d28'; q.lineWidth = .24; q.stroke(win);
    lit(q, () => fp(q, 'M4.2,1.8 L6.8,1.8 L2.4,9 L-2.6,9Z', lg(q, 6, 1, 0, 9, 'rgba(180,190,255,.34)', 'rgba(150,140,255,0)')));
    disc(q, -5.8, 2.6, 2.2, 2.2, rg(q, -5.8, 2.6, 2.2, 'rgba(255,170,70,.5)', 'rgba(255,120,40,0)')); disc(q, -5.8, 2.6, .16, .26, '#ffe9a0');
    q.fillStyle = lg(q, 0, 7.6, 0, 10, '#5a3a58', '#1a0d24'); q.fillRect(-bw / 2, 7.6, bw, 4);
  },
  dawn(q, bw) {
    q.fillStyle = lg(q, 0, -1, 0, 7.4, '#3f6fd0', '#86a8ec', '#ffd0b0', '#fff0c4'); q.fillRect(-bw / 2, -1.5, bw, 12);
    disc(q, 0, 4.6, 7, 7, rg(q, 0, 4.6, 7, 'rgba(255,248,205,.95)', 'rgba(255,225,150,.35)', 'rgba(255,210,130,0)')); disc(q, 0, 4.6, 1.25, 1.25, '#fffdf0');
    softCloud(q, -6, 2.4, 1.5, '255,250,245', '240,180,190', 2); softCloud(q, 6.4, 2, 1.6, '255,250,245', '240,180,190', 22); softCloud(q, 1.4, 1, 1, '255,250,245', '225,185,215', 44);
    ridge(q, bw, 6.2, 1.5, 1.3, '#8f90cc', '#e8b0b8'); ridge(q, bw, 6.8, 1, 4.2, '#5f78a8', '#a8a0c0');
    q.save(); q.translate(-7, 6.9); q.scale(.0062, .0062); ruin(q); q.restore();
  },
});

function drakeAt(g, x, y, size, opts, flip = 1, turn = 0) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(flip * size / 380, size / 380); drake(g, opts); g.restore(); }
function small(g, x, y, size, draw, opts, flip = 1) { g.save(); g.translate(x, y); g.scale(flip * size, size); g.translate(-.5, -.93); draw(g, opts); g.restore(); }
function dim(g, W, rgba) { g.fillStyle = rgba; g.fillRect(-W, -2, W * 2, 13); }
function dip(g, W, t, cuts) {
  const c = Math.max(0, ...cuts.map(x => 1 - Math.abs(t - x) / .1));
  if (c) { g.globalAlpha = c; dim(g, W, '#07040f'); g.globalAlpha = 1; }
}
function shade(g, x, y, r) { disc(g, x, y, r, r * .15, 'rgba(14,5,26,.5)'); }
// Karanlıkta parlayan gözler
function eyes(g, x, y, s, t, c) { if (Math.sin(t * 1.7 + x * 3) > -.85) for (const k of [-1, 1]) { halo(g, x + k * s, y, s * 2, c, .6); disc(g, x + k * s, y, s * .42, s * .26, '#fff4c0'); } }

/* ---------- 1. Kaçırılma ---------- */
function cineIntro(g, W, t) {
  prepare(g, W, 'intro', ['dusk', 'palace', 'near', 'terrace', 'arch', 'storm', 'wastes', 'cliff', 'rock', 'vignette']);
  g.save();
  if (t < 2) {
    camera(g, 1 + t * .04, -.4, 5.6);
    layer(g, W, 'dusk', -t * .06); layer(g, W, 'palace', t * .05); layer(g, W, 'near', t * .2, .55 + t * .05);
    halo(g, -.5, 5, 4.6, '255,190,110', .3); motes(g, W, t, 34, '255,226,140', 2);
    for (let i = 0; i < 5; i++) { const x = -6 + t * .7 + i * .5, y = 2.5 + Math.abs(i - 2) * .24, f = Math.sin(t * 9 + i) * .08; line(g, [[x - .16, y - f], [x, y], [x + .16, y - f]], '#2b1a48', .035); }
  } else if (t < 4) {
    // Terasta: Emrah laptopunda ölçümü gösterir, Pınar gülümser
    const p = t - 2;
    camera(g, 1.12 + p * .05, 0, 6.6);
    layer(g, W, 'dusk', -.3); layer(g, W, 'terrace');
    shade(g, -1.5, 7.95, 1.3); shade(g, 1.35, 7.95, 1.1);
    actor(g, -1.5, 7.95, 4.7, emrah, { t, pose: 'laptop', look: 1, flow: .14, smile: 1 });
    actor(g, 1.35, 7.95, 4.35, pinar, { t, pose: 'calm', look: -1 });
    halo(g, -1.4, 5.5, 1.3, '110,255,230', .22); halo(g, 0, 5, 4.6, '255,200,130', .16);
    layer(g, W, 'arch'); motes(g, W, t, 26, '255,226,140', 2);
    dim(g, W, `rgba(12,4,28,${ease(t, 3.4, 4) * .6})`);
  } else if (t < 5.3) {
    // Ejderha bulutların arasından kükrer
    const p = (t - 4) / 1.3, flash = (p > .12 && p < .2) || (p > .28 && p < .31), roar = ease(p, .25, .5);
    g.translate(Math.sin(t * 50) * .07 * roar, Math.cos(t * 43) * .05 * roar);
    layer(g, W, 'storm', p * .3);
    if (flash) { bolt(g, -6, -.5, 3); bolt(g, 6.6, -.5, 12); }
    halo(g, -2, 5, 7, '255,110,40', .15 + roar * .4);
    g.save(); g.globalAlpha = Math.min(1, p * 4); g.translate(2.6 - p * .7, 4.4); g.scale(.052 + p * .008, .052 + p * .008); g.rotate(roar * .08);
    fp(g, 'M4,-18 C40,-30 90,-6 150,60 L70,110 C50,70 24,40 -6,20Z', lg(g, 60, -20, 40, 80, '#7fe6b4', '#2a9a78', '#115548', '#08302f'), INK, 3.2);
    fp(g, 'M-6,20 C24,40 50,70 70,110 L38,116 C26,80 8,48 -22,24Z', lg(g, 0, 20, 50, 110, '#ffcf7a', '#d9772e'), INK, 2);
    for (let i = 0; i < 12; i++) fp(g, `M${26 + (i % 4) * 20 + Math.floor(i / 4) * 5},${2 + Math.floor(i / 4) * 18 + (i % 4) * 13} q5,8 11,1`, null, 'rgba(200,255,225,.35)', 2);
    if (roar > .3) flameBreath(g, -60, 12, 190 * roar, t, .36);
    drakeHead(g, { t, open: .15 + roar * .85 });
    g.restore();
    motes(g, W, t, 50, '255,140,70', -4);
    if (flash) dim(g, W, 'rgba(255,225,205,.3)');
  } else if (t < 7) {
    // Kaçırma: ejderha sağdan dalar, Pınar'ı alıp yükselir
    const dive = ease(t, 5.3, 5.75), lift = ease(t, 5.85, 7), jump = ease(t, 6, 6.6);
    g.translate(Math.sin(t * 47) * .06, Math.cos(t * 53) * .05);
    camera(g, 1.03 + lift * .05, 1, 5);
    layer(g, W, 'storm'); layer(g, W, 'terrace'); dim(g, W, 'rgba(28,6,44,.36)');
    const px = 1.35 + lift * 3.4, py = 7.95 - lift * 4.7, rise = lift > 0;
    const mx = mix(10, 1.7, dive) + lift * 3.4, my = mix(-1, 2.5, dive) - lift * 3.9;
    drakeAt(g, mx, my, 8, { t, speed: 12, open: rise ? .25 : .9 }, rise ? -1 : 1, rise ? -lift * .16 : .1);
    halo(g, px, py - 2.4, 2.6, '255,215,150', .3);
    actor(g, px, py, 4.35, pinar, { t, pose: t > 5.5 ? 'scared' : 'calm', flow: lift }, lift * .14);
    const kx = -1.5 + jump * 1.7, ky = 7.95 - Math.sin(jump * 1.75) * 1.5;
    shade(g, kx, 7.98, 1.2);
    actor(g, kx, ky, 4.7, emrah, { t, look: 1, flow: .2 + jump * .75, pose: jump > .02 ? 'leap' : 'stand' }, jump * .15);
    layer(g, W, 'arch'); motes(g, W, t, 40, '255,170,110', -5);
  } else if (t < 9.6) {
    // Harabe ve bekçileri
    const p = ease(t, 7, 9), flash = Math.sin(t * 7.3) * Math.sin(t * 31) > .72;
    camera(g, 1 + ease(t, 7.6, 9.6) * .1, 2, 1.4);
    layer(g, W, 'storm', (t - 7) * -.12);
    if (flash) bolt(g, -1.8, -.6, 31);
    layer(g, W, 'wastes');
    small(g, -7.4 + (t - 7) * .25, 7.75, 1.6, wolf, { t, angry: true }, -1); small(g, -5.5 + (t - 7) * .2, 7.95, 1.35, wolf, { t: t + 1 }, -1);
    small(g, -2.6, 7.95, 2, lion, { t, angry: true }); small(g, 7.2, 7.95, 1.7, lion, { t: t + 2 }, -1);
    small(g, -1.4 + Math.cos(t) * 1.2, 3.3 + Math.sin(t * 1.6) * .4, 1.3, eagle, { t, angry: true }); small(g, 7.6 + Math.sin(t) * .8, 4.2, 1.1, eagle, { t: t + 1 });
    const cx = 3, cy = 8.5 - 3.32 * 1.42, land = p > .97, k = 1 - p * .45;
    const x = mix(-9, cx, p), y = mix(5.4, cy - .3, p) - Math.sin(p * 3.14) * .5;
    if (!land) { drakeAt(g, x, y - .9 * k, 5.4 * k, { t, speed: 10 }, -1); halo(g, x, y + .6, 1.6 * k, '255,215,150', .5); actor(g, x, y + 1.5 * k, 1.7 * k, pinar, { t, pose: 'scared', flow: .8 }, .2); }
    else {
      drakeAt(g, cx + .25, cy - 1.45, 3.1, { t, speed: 3, open: .5 + Math.sin(t * 3) * .5 });
      g.save(); g.beginPath(); g.rect(cx - .24, cy - .6, .48, .9); g.clip(); g.fillStyle = '#ffcf7a'; g.fillRect(cx - 1, cy - 1, 2, 2); actor(g, cx, cy + .32, .84, pinar, { t, pose: 'scared' }); g.restore();
      for (let i = -2; i <= 2; i++) line(g, [[cx + i * .11, cy - .52], [cx + i * .11, cy + .3]], '#1a0f28', .03);
      halo(g, cx, cy - .1, 1.6, '255,200,110', .5 + Math.sin(t * 8) * .08);
    }
    motes(g, W, t, 50, '255,130,80', -4);
    if (flash) dim(g, W, 'rgba(255,205,205,.16)');
  } else {
    // Emrah sinyali bulur
    const p = ease(t, 9.6, 14), on = ease(t, 10.4, 11);
    camera(g, 1 + p * .1, -2, 4.6);
    layer(g, W, 'dusk', -2.2); dim(g, W, `rgba(30,8,40,${.42 - on * .14})`); layer(g, W, 'cliff', p * -.25);
    const bx = 5.25 - p * .25;
    halo(g, bx, 3.9, 1.1, '255,205,120', .75 + Math.sin(t * 6) * .15);
    drakeAt(g, bx + Math.cos(t * .8) * 1.9, 2.5 + Math.sin(t * 1.6) * .3, 1.9, { t, speed: 7 }, Math.sin(t * .8) > 0 ? 1 : -1);
    // Multimetreden kuleye giden sinyal
    lit(g, () => { for (let i = 0; i < 4; i++) { const q = (t * .55 + i / 4) % 1, x = mix(-.1, bx, q), y = mix(3.5, 3.9, q); g.globalAlpha = on * (1 - q) * .8; g.beginPath(); g.arc(x, y, .25 + q * .8, -.9, .9); g.strokeStyle = '#8dffe6'; g.lineWidth = .06; g.stroke(); } });
    layer(g, W, 'rock'); shade(g, -2.8, 7.88, 1.7);
    actor(g, -2.8, 7.85, 5.3, emrah, { t, look: 1, flow: .55 + Math.sin(t * 1.4) * .1, pose: on > .1 ? 'scan' : 'laptop' });
    halo(g, -2.7, 4.8, 1.9, '110,255,230', .16 + on * .16); halo(g, -.6, 3.4, 1.2, '255,225,120', on * .4);
    motes(g, W, t, 46, '255,190,110', 3);
  }
  g.restore();
  layer(g, W, 'vignette'); dip(g, W, t, [2, 4, 5.3, 7, 9.6]);
}

/* ---------- 2 ve 3. Kat geçişleri ---------- */
function cineClimb(from) {
  return (g, W, t) => {
    prepare(g, W, 'climb', ['storm', 'dusk', 'tall', 'cell', 'vignette']);
    g.save();
    if (t < 3.3) {
      const p = Math.min(1, Math.max(0, (t - .15) / 3)), f = from - 1, w = 76 - f * 13, s = f % 2 ? -1 : 1;
      const x = s * mix(-w + 14, w - 14, p) * .042, y = 2 + (-f * 100 - 2 - p * 97) * .042, cam = 6.3 - y;
      layer(g, W, from === 1 ? 'dusk' : 'storm', 0, p * .4);
      if (from === 1) dim(g, W, 'rgba(24,10,52,.35)');
      if (from === 2) drakeAt(g, mix(9, -9, p), 2.6 + Math.sin(t * 2) * .4, 5, { t, speed: 7, open: .6 });
      layer(g, W, 'tall', 0, cam);
      // Üst katın pencerelerinden bakan bekçiler
      for (const k of [-.5, 0, .5]) eyes(g, k * (w - 13) * .042, cam + 2 + (-(f + 1) * 100 - 44) * .042, .16, t, from === 1 ? '255,225,90' : '255,90,50');
      small(g, (from === 1 ? -5.6 : 6) + Math.sin(t * 1.4) * .8, 4 + Math.cos(t * 2) * .5, 1.8, eagle, { t, angry: true }); small(g, (from === 1 ? 6 : -5.4) + Math.sin(t * 1.1) * .9, 6.4, 1.3, eagle, { t: t + 2 });
      halo(g, x, y + cam - 1.4, 2.4, '255,205,140', .4);
      actor(g, x, y + cam, 2.7, emrah, { t, step: Math.sin(t * 13), flow: .55, look: 1, pose: 'stand' }, 0, s);
      motes(g, W, t, 36, from === 1 ? '190,215,255' : '255,150,90', 3);
    } else {
      // Pınar yaklaşan adımları duyar
      const p = (t - 3.3) / 1.7;
      camera(g, 1.12 + p * .07, 0, 5);
      layer(g, W, 'cell'); shade(g, 0, 8.3, 1.5);
      halo(g, 0, 5, 4, '200,200,255', .25);
      actor(g, 0, 8.3, 5.6, pinar, { t, pose: from === 1 ? 'calm' : 'wave', mood: from === 1 ? 'smile' : 'joy', look: from === 1 ? -1 : 0 });
      for (let i = 0; i < 4; i++) { const q = (p * .8 + i / 4) % 1; g.globalAlpha = Math.sin(q * 3.14); heart(g, 1.7 + Math.sin(i * 2 + t) * .5 + i * .25, 4.6 - q * 2.2, .12 + i * .03, '#ff7a94'); } g.globalAlpha = 1;
      for (let x = -8; x <= 8; x += 3.2) { const c = lg(g, x - .13, 0, x + .13, 0, '#0f0a18', '#6a6488', '#1c1428'); g.fillStyle = c; g.fillRect(x - .13, -2, .26, 13); }
      g.fillStyle = '#1c1428'; g.fillRect(-W, 1.15, W * 2, .24);
      motes(g, W, t, 20, '200,210,255', 2);
    }
    g.restore();
    layer(g, W, 'vignette'); dip(g, W, t, [3.3]);
  };
}

/* ---------- 4. Kavuşma ---------- */
function cage(g, x, open) {
  const bar = (a, b) => { line(g, [[x + a, 7.95], [x + b, 3.3]], INK, .2); line(g, [[x + a, 7.95], [x + b, 3.3]], '#a89cc8', .1); };
  for (const a of [-1.35, 1.35]) bar(a, a);
  for (const a of [-.8, -.27, .27, .8]) bar((a + 1.35) * (1 - open * .8) - 1.35, (a + 1.35) * (1 - open * .8) - 1.35);
  for (const y of [3.3, 7.95]) { line(g, [[x - 1.45, y], [x + 1.45, y]], INK, .28); line(g, [[x - 1.45, y], [x + 1.45, y]], '#7a6ea0', .16); }
  fp(g, `M${x - 1.45},3.2 Q${x},1.7 ${x + 1.45},3.2Z`, lg(g, 0, 2, 0, 3.2, '#a89cc8', '#4a3f70'), INK, .08);
}
function cineReunion(g, W, t) {
  prepare(g, W, 'finale', ['chamber', 'dawn', 'terrace', 'arch', 'vignette']);
  g.save();
  if (t < 5) {
    // Kilit elektronik: Emrah ölçer ve açar
    const walk = ease(t, 0, 1.5), open = ease(t, 2.6, 3), run = ease(t, 3.3, 4.7), hack = t > 1.5 && t < 2.6;
    camera(g, 1.04 + walk * .06, .6, 6);
    layer(g, W, 'chamber');
    const ex = mix(-W / 2 - 1.5, -.9, walk), px = mix(3.3, .95, run);
    shade(g, ex, 8.05, 1.3); shade(g, px, 8.05, 1.1);
    if (run < .05) actor(g, px, 8, 4.35, pinar, { t, pose: t > 1 ? 'wave' : 'calm', mood: 'joy', look: -1 });
    cage(g, 3.3, open);
    if (run >= .05) actor(g, px, 8, 4.35, pinar, { t, pose: 'wave', mood: 'joy', look: -1, flow: -run * (1 - run) * 1.6 }, 0);
    actor(g, ex, 8 - Math.abs(Math.sin(t * 9)) * .08 * (walk < 1 ? 1 : 0), 4.7, emrah, { t, look: 1, smile: open ? 1 : 0, pose: hack || (open && t < 3.3) ? 'scan' : 'stand', step: walk < 1 ? Math.sin(t * 13) : 0, flow: .2 + (1 - walk) * .5 });
    if (t < 3.3) { box(g, 1.72, 5.5, .46, .62, .08, INK); box(g, 1.78, 5.56, .34, .5, .05, '#3d4458'); disc(g, 1.95, 5.72, .1, .1, open ? '#6dff9a' : '#ff5a4a'); halo(g, 1.95, 5.72, .7, open ? '110,255,150' : '255,90,70', .7); }
    if (hack) { lit(g, () => { for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 7; i++) pts.push([mix(ex + 2.3, 1.95, i / 7), mix(4.2, 5.7, i / 7) + (i % 7 ? (rnd(Math.floor(t * 24) + i * 7 + k * 31) - .5) * .5 : 0)]); line(g, pts, k ? 'rgba(120,235,255,.6)' : '#f2ffff', k ? .07 : .04); } }); halo(g, 1.9, 5.6, 1.7, '130,235,255', .5); }
    if (open && t < 3.7) { const a = t - 2.6; for (let i = 0; i < 24; i++) { const an = rnd(i) * 6.28, r = a * (1.5 + rnd(i + 5) * 2.4); g.globalAlpha = Math.max(0, 1 - a); g.drawImage(dotOf('255,225,130'), 1.95 + Math.cos(an) * r - .14, 5.6 + Math.sin(an) * r + a * a - .14, .28, .28); } g.globalAlpha = 1; }
    motes(g, W, t, 26, '255,220,160', 2);
  } else if (t < 9) {
    // Yakın plan: Pınar steteskopla Emrah'ın kalbini dinler
    const p = (t - 5) / 4, beat = Math.max(0, Math.sin(t * 9)) ** 6;
    camera(g, 1.08 + p * .1, 0, 4);
    g.save(); camera(g, 1.5, 0, 4); layer(g, W, 'chamber'); g.restore();
    dim(g, W, 'rgba(60,20,50,.18)'); halo(g, 0, 4, 7, '255,205,140', .4);
    actor(g, -2, 11.3, 8.8, emrah, { t, look: 1, smile: 1, pose: 'hold', flow: .12 });
    actor(g, 2, 11.2, 8.2, pinar, { t, pose: 'listen', mood: 'joy', look: -1 });
    halo(g, -.7, 6.4, 1 + beat * .8, '255,110,130', .35 + beat * .4);
    heart(g, -.7, 6.2 - beat * .05, .16 + beat * .12, '#ff5f80');
    for (let i = 0; i < 12; i++) { const q = (t * .22 + rnd(i)) % 1; g.globalAlpha = Math.sin(q * 3.14) * .9; heart(g, (rnd(i + 20) - .5) * 9 + Math.sin(t + i) * .3, 8 - q * 7.4, .13 + rnd(i) * .16, i % 3 ? '#ff7a94' : '#ffd766'); } g.globalAlpha = 1;
    motes(g, W, t, 30, '255,225,170', 2);
  } else {
    // Yeni sabah: bekçiler artık dost
    const p = ease(t, 9, 14);
    camera(g, 1.14 - p * .1, 0, 6.4);
    layer(g, W, 'dawn', 0, p * -.25); layer(g, W, 'terrace'); dim(g, W, 'rgba(255,215,160,.12)');
    drakeAt(g, mix(8.5, 4.4, p), 3.1 + Math.sin(t * 1.5) * .3, 3.6, { t, speed: 5, tone: 'jade' });
    small(g, -5 + Math.sin(t * .7) * .6, 2.9 + Math.cos(t) * .3, 1.2, eagle, { t });
    small(g, -4.2, 8.1, 1.9, wolf, { t: t * .3 }); small(g, 4.3, 8.15, 2.1, lion, { t: t * .4 });
    shade(g, -1.05, 8, 1.3); shade(g, 1.05, 8, 1.1);
    actor(g, 1.1, 8, 4.35, pinar, { t, pose: 'hold', mood: 'joy', look: -1 });
    actor(g, -1.15, 8, 4.7, emrah, { t, look: 1, smile: 1, pose: 'hold', flow: .22 });
    heart(g, 0, 2.7 + Math.sin(t * 4) * .08, .32 + Math.sin(t * 6) * .03, '#ff4f74'); halo(g, 0, 2.8, 1.3, '255,140,160', .5);
    halo(g, 0, 4.6, 6, '255,240,190', .28);
    layer(g, W, 'arch');
    for (let i = 0; i < 46; i++) { const y = (rnd(i) * 10 + t * (.6 + rnd(i + 5))) % 10 - .6, x = (rnd(i + 30) - .5) * W + Math.sin(t + i) * .5, a = t * 2 + i; g.beginPath(); g.ellipse(x, y, .1, .055 * Math.abs(Math.cos(a)) + .012, a, 0, 6.29); g.fillStyle = ['#ff9fb4', '#ffe08a', '#fff', '#ffc2d0'][i % 4]; g.fill(); }
    motes(g, W, t, 26, '255,245,200', 2);
  }
  g.restore();
  g.save(); if (t >= 9) g.globalAlpha = .45; layer(g, W, 'vignette'); g.restore();
  dip(g, W, t, [5, 9]);
}

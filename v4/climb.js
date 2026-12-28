'use strict';
/* ---------- 2 ve 3. Kat geçişleri: ay ışığından ilk sabah ışığına, 5'er saniye ---------- */
const MOON = { warm: '190,210,255', a: .26, cool: '30,22,66', c: .52, rim: '#dfe8ff', r: .85 };
const FIRST = { warm: '255,196,120', a: .32, cool: '52,30,92', c: .46, rim: '#ffe2a6', r: .95 };

// Tek tek boyanmış taşlardan duvar
function stones(q, x0, y0, x1, y1, cols, h = .5) {
  for (let r = 0, y = y0; y < y1; y += h, r++) for (let x = x0 - rnd(r + 3) * .8, i = 0; x < x1; i++) {
    const w = .7 + rnd(r * 17 + i) * .75, k = rnd(r * 31 + i * 7);
    box(q, x + .03, y + .03, w - .06, h - .06, .09, cols[Math.floor(k * cols.length)]);
    line(q, [[x + .1, y + .07], [x + w - .14, y + .07]], 'rgba(255,236,206,.16)', .035); line(q, [[x + .1, y + h - .06], [x + w - .06, y + h - .06], [x + w - .06, y + .14]], 'rgba(34,20,60,.26)', .035);
    if (k > .86) line(q, [[x + w * .4, y + .1], [x + w * .5, y + h * .5], [x + w * .42, y + h - .1]], 'rgba(34,20,60,.35)', .025);
    x += w;
  }
}
const arch = (x, w, y0, y1) => `M${x - w},${y1} L${x - w},${y0 + w} Q${x - w},${y0} ${x},${y0} Q${x + w},${y0} ${x + w},${y0 + w} L${x + w},${y1}Z`;
// Duvardan pencere boşluğu açar: arkasındaki gökyüzü ayrı katmandır
function opening(q, x, w, y0, y1, lit, dark) {
  const p = new Path2D(arch(x, w, y0, y1));
  q.strokeStyle = dark; q.lineWidth = .52; q.stroke(p); q.strokeStyle = lit; q.lineWidth = .4; q.stroke(p); q.strokeStyle = 'rgba(52,30,80,.4)'; q.lineWidth = .06; q.stroke(p);
  q.save(); q.globalCompositeOperation = 'destination-out'; q.fill(p); q.restore();
  box(q, x - w - .34, y1 - .02, w * 2 + .68, .26, .06, lit);
}
Object.assign(PLATES, {
  moonSky: [wide(-1, 11), .5, (q, w) => {
    skyWash(q, w, ['#1f2350', '#3b3a74', '#6f5c98', '#b97f9e', '#eab09a'], ['150,160,220', '90,70,140', '60,50,110', '200,140,170']);
    for (let i = 0; i < 120; i++) { const r = .012 + rnd(i) ** 4 * .035; disc(q, (rnd(i + 200) - .5) * w, rnd(i + 400) * 6 - 1, r, r, `rgba(255,248,230,${.35 + rnd(i + 9) * .6})`); }
    disc(q, -5.8, 2.8, 5, 4, rg(q, -5.8, 2.8, 5, 'rgba(236,240,255,.7)', 'rgba(170,180,240,.22)', 'rgba(150,160,230,0)')); disc(q, -5.8, 2.8, 1, 1, '#fdf6e6');
    for (let i = 0; i < 6; i++) disc(q, -5.8 + (rnd(i + 3) - .5) * 1.2, 2.8 + (rnd(i + 8) - .5) * 1.2, .1 + rnd(i) * .13, .09 + rnd(i) * .1, 'rgba(150,140,190,.24)');
  }],
  moonClouds: [wide(0, 6), .7, (q, w) => { const c = ['#e9e4f6', '#9a90c4', '#51497f']; cumulus(q, -9.4, 4.4, 1.3, 4, c, .85); cumulus(q, -3.6, 1.7, .8, 30, c, .7); cumulus(q, 5.8, 3.4, 1.6, 55, c, .85); cumulus(q, 10.2, 1.8, 1.1, 80, c, .8); cumulus(q, 7.2, 5, .8, 111, c, .75); }],
  hillsMoon: [wide(3.4, 5), .6, (q, w) => { washRidge(q, w, 6.3, 1.5, 2.3, '150,140,200', '78,66,124', '206,160,186'); washRidge(q, w, 7.2, .9, 5.4, '104,92,150', '56,46,96', '150,116,160'); }],
  firstSky: [wide(-1, 11), .5, (q, w) => {
    skyWash(q, w, ['#4a3a72', '#8a5a88', '#d98a80', '#f6c27a', '#fff1d6'], ['255,214,150', '200,120,140', '130,90,150', '255,190,130']);
    disc(q, -7, 5.4, 9, 6, rg(q, -7, 5.4, 9, 'rgba(255,246,220,.95)', 'rgba(246,198,103,.5)', 'rgba(246,190,110,0)'));
  }],
  firstClouds: [wide(0, 6), .7, (q, w) => { const c = ['#fff1d6', '#f0a88c', '#9a628c']; cumulus(q, -8.8, 3.1, 1.3, 14, c); cumulus(q, 5.6, 2.4, 1.6, 65, c); cumulus(q, 10.4, 4, 1.1, 90, c, .85); cumulus(q, -4.4, 4.7, .7, 121, c, .8); cumulus(q, 6.8, 4.9, .8, 141, c, .8); }],
  stairs: [() => [-6.5, -21, 13, 23.5], .85, q => {
    q.save(); q.translate(0, 2); q.scale(.042, .042); ruin(q);
    // Taş dokusu ve sarmaşık
    for (let f = 0; f < 3; f++) for (let i = 0; i < 80; i++) {
      const w = 70 - f * 13, y = -f * 100 - 4 - rnd(f * 90 + i) * 84, l = rnd(i + f * 40 + 5), x = -w + l * w * 2;
      if (i < 46) box(q, x - 6, y, 9 + rnd(i) * 7, 6, 1.6, i % 3 ? 'rgba(255,232,214,.1)' : 'rgba(40,22,64,.16)');
      else { q.beginPath(); q.ellipse(-w + rnd(i + f) ** 2 * 26, y, 3.6, 2.2, rnd(i) * 3, 0, 6.29); q.fillStyle = i % 2 ? 'rgba(47,127,115,.75)' : 'rgba(110,140,110,.7)'; q.fill(); }
    }
    for (let f = 0; f < 3; f++) {
      const w = 76 - f * 13, s = f % 2 ? -1 : 1;
      for (let k = 0; k <= 12; k++) {
        const x = s * mix(-w + 14, w - 14, k / 12), y = -f * 100 - 2 - k * 8.1;
        fp(q, `M${x - 6},${y + 6} l13,0 l5,9 l-10,2Z`, 'rgba(34,20,60,.34)'); // basamağın sağa düşen gölgesi
        box(q, x - 7, y, 14, 7, 1.4, '#4a3260'); box(q, x - 6.4, y + .6, 12.8, 5.6, 1.2, lg(q, x - 6, y, x + 7, y + 5, '#f6dcc8', '#b48a9c', '#6e4c7c')); line(q, [[x - 5.6, y + 1.2], [x + 5.4, y + 1.2]], 'rgba(255,246,224,.7)', .8);
      }
    }
    q.restore();
  }],
  cellWall: [wide(-1, 11), .9, (q, w) => {
    q.fillStyle = '#4b3b6e'; q.fillRect(-w / 2, -1, w, 11); stones(q, -w / 2, -1, w / 2, 7.7, ['#7a6a9c', '#6a5a90', '#84709c', '#5e5086', '#746698']);
    opening(q, -5, 1.25, 1.5, 4.9, '#b9a8c6', '#3b2450');
    for (const k of [-.6, 0, .6]) line(q, [[-5 + k, 1.6], [-5 + k, 4.9]], '#3b2450', .1);
    // Duvara kazılmış kalp ve çentikler, sarmaşık, mum
    q.save(); q.globalAlpha = .55; for (let i = 0; i < 4; i++) line(q, [[4.3 + i * .2, 3.4], [4.36 + i * .2, 4]], '#e6dcf0', .05); line(q, [[4.1, 3.9], [5.2, 3.5]], '#e6dcf0', .05); q.restore();
    fp(q, 'M6.2,4.6 L7.4,4.6 L7.2,4.85 L6.4,4.85Z', '#5a3a5c', INK, .05); box(q, 6.66, 4.05, .28, .56, .05, '#fff1d6'); disc(q, 6.8, 3.85, .1, .2, '#ffd27a');
    disc(q, 6.8, 3.9, 2.4, 2.2, rg(q, 6.8, 3.9, 2.4, 'rgba(255,190,110,.5)', 'rgba(255,170,90,0)'));
    for (let i = 0; i < 22; i++) bush(q, -7.6 + Math.sin(i) * .3 + i * .05, -.4 + i * .27, .22, i * 13, ['#3a4a6e', '#3d6a78', '#9ab0a8'], i % 4 ? null : '#d8b8dc');
    q.fillStyle = lg(q, -9, 7.6, 8, 9, '#8a78a4', '#5a487c', '#33264f'); q.fillRect(-w / 2, 7.7, w, 4); line(q, [[-w / 2, 7.72], [w / 2, 7.72]], 'rgba(34,20,60,.5)', .06);
    for (let i = 0; i < 90; i++) { const x = 3.2 + rnd(i) * 3.6, y = 7.95 - rnd(i + 4) * .5 * Math.sin((x - 3.2) / 3.6 * 3.14); line(q, [[x, y], [x + .4, y - .12 + rnd(i + 7) * .24]], i % 2 ? '#c9a878' : '#a08068', .045); } // saman
  }],
  bars: [wide(-1, 11), .6, (q, w) => {
    for (let x = -Math.floor(w / 6.4) * 3.2 + 1.6; x < w / 2; x += 3.2) { q.fillStyle = lg(q, x - .16, 0, x + .16, 0, '#a99cc8', '#564a7c', '#2B2145'); q.fillRect(x - .16, -1, .32, 12); }
    box(q, -w / 2, 1.3, w, .3, .04, lg(q, 0, 1.3, 0, 1.6, '#8478a8', '#3a2f5e'));
  }],
});

const stairsShot = from => (g, W, t) => {
  const L = from === 1 ? MOON : FIRST, name = from === 1 ? 'moon' : 'first', p = Math.min(1, Math.max(0, (t - .1) / 3.3)), f = from - 1, w = 76 - f * 13, s = f % 2 ? -1 : 1;
  const n = p * 12, k = (Math.floor(n) + ease(n % 1, 0, 1) * .6 + (n % 1) * .4) / 12; // her basamakta ağırlık hissedilir
  const x = s * mix(-w + 14, w - 14, k) * .042, y = 2 + (-f * 100 - 2 - k * 97.2) * .042, smooth = 2 + (-f * 100 - 2 - p * 97.2) * .042;
  const cam = { z: 1 + ease(t, 0, 3.6) * .07, fx: 0, fy: 5, x: s * mix(-1, 1, ease(t, 0, 3.4)) * .7, y: smooth - 6.5 }, far = { z: cam.z, fx: 0, fy: 5, x: cam.x * 2, y: -p * 4 };
  deep(g, far, .05, () => plate(g, W, name + 'Sky')); deep(g, far, .16, () => { g.translate(t * .14, 0); plate(g, W, name + 'Clouds'); });
  deep(g, far, .3, () => { g.translate(0, .9); plate(g, W, from === 1 ? 'hillsMoon' : 'hillsFar'); }); deep(g, far, .45, () => { g.save(); g.translate(t * .3, 5.6 + .6); plate(g, W, 'mist'); g.restore(); });
  if (from === 2) deep(g, far, .5, () => drakeCel(g, 'drake', mix(8.5, -9, ease(t, -.4, 3.6)), 3.6 + Math.sin(t * 2) * .35, 4.2, { t, speed: 7, open: .3 }, L, 1));
  deep(g, cam, 1, () => {
    plate(g, W, 'stairs');
    for (const c of [-.5, 0, .5]) eyes(g, c * (w - 13) * .042, 2 + (-(f + 1) * 100 - 44) * .042, .15, t, from === 1 ? '255,225,130' : '255,150,80');
    halo(g, x, y - 1.4, 2.2, L.warm, .22); disc(g, x + .5, y - 1.2, .7, 1.4, 'rgba(34,20,60,.2)');
    const face = from === 1
      ? track(t, [[0, { ...CALM, fierce: .5, smile: -.1, look: .7, up: .6 }], [2.2, { ...CALM, fierce: .4, open: .25, smile: .2, look: .6, up: .7 }], [3.2, { ...CALM, fierce: .1, smile: .8, open: .2, look: .5, up: .9, lid: 1.1 }]])
      : track(t, [[0, { ...CALM, fierce: .5, smile: .3, look: .7, up: .6 }], [1.6, { ...CALM, smile: .9, open: .3, look: .7, up: .8, lid: 1.1 }]]);
    g.save(); g.translate(x, y);
    cel(g, 'emrah', [-2.4, -4, 4.8, 4.5], q => { q.scale(s * .0158, .0158); emrahCel(q, { t, face, flow: -.55 - Math.sin(t * 2) * .1, head: -.06 + Math.sin(n * 3.14) * .03, pose: stride(n * 3.1416, 14, 20, .2 + f * .04, .55) }); }, L);
    g.restore();
  });
  deep(g, { ...cam, y: 0 }, 1, () => cel(g, 'eagles', [-8.6, 1.2, 17.2, 5.6], q => { small(q, (from === 1 ? -6 : 6.2) + Math.sin(t * 1.4) * .7, 4.4 + Math.cos(t * 2) * .4 + p * .6, 1.6, eagle, { t }); small(q, (from === 1 ? 6.4 : -5.8) + Math.sin(t * 1.1) * .8, 6 + p * .5, 1.2, eagle, { t: t + 2 }); }, L, undefined, 0, 14));
  deep(g, { ...far, y: -p * 5 }, 1.5, () => { g.save(); g.translate(-t * .6, 7.2); g.globalAlpha = .5; plate(g, W, 'mist'); g.restore(); });
  halo(g, -6.4, from === 1 ? 2.8 : 5.2, 6, L.warm, .2); motes(g, W, t, 26, from === 1 ? '200,220,255' : '255,220,150', 3);
};

// Pınar ayak seslerini duyar: önce umut, sonra sevinç
const cellShot = from => (g, W, t) => {
  const L = from === 1 ? MOON : FIRST, name = from === 1 ? 'moon' : 'first', cam = { z: 1.04 + ease(t, 2.9, 5.4) * .13, fx: .2, fy: 4.4, x: .6 - ease(t, 2.9, 5.2) * .7 };
  deep(g, cam, .06, () => plate(g, W, name + 'Sky')); deep(g, cam, .2, () => { g.translate(t * .1, 0); plate(g, W, name + 'Clouds'); });
  deep(g, cam, .85, () => {
    plate(g, W, 'cellWall');
    if (from === 2) { g.fillStyle = lg(g, -6, 0, 9, 8, 'rgba(255,190,120,.3)', 'rgba(255,160,120,.12)', 'rgba(60,30,80,.12)'); g.save(); g.beginPath(); g.rect(-W, -1, W * 2, 12); g.moveTo(-6.25, 4.9); g.lineTo(-6.25, 2.75); g.quadraticCurveTo(-6.25, 1.5, -5, 1.5); g.quadraticCurveTo(-3.75, 1.5, -3.75, 2.75); g.lineTo(-3.75, 4.9); g.closePath(); g.fill('evenodd'); g.restore(); }
    lit(g, () => fp(g, 'M-6.2,4.9 L-6.2,2.7 Q-5.8,1.6 -4.9,1.5 Q-4.2,1.6 -3.8,2.4 L4.8,8.6 L-1.8,9Z', lg(g, -5.4, 2.6, 1.6, 8.8, `rgba(${L.warm},.05)`, `rgba(${L.warm},.3)`, `rgba(${L.warm},.02)`))); // pencereden süzülen ışık
    halo(g, 6.8, 3.85, 1.3, '255,205,120', .45 + Math.sin(t * 11) * .06);
  });
  deep(g, cam, 1, () => {
    const face = from === 1
      ? track(t, [[3, { ...CALM, worry: .8, smile: -.3, look: .1, up: -.6, lid: .85 }], [3.65, { ...CALM, worry: .6, look: -.8, up: .6, lid: 1.2, open: .15 }], [4.3, { ...CALM, worry: .2, smile: .9, look: -.7, up: .5, lid: 1.05, blush: .4 }]])
      : track(t, [[3, { ...CALM, smile: .4, look: -.8, up: .5, lid: 1.15 }], [3.6, { ...CALM, smile: 1, open: .5, look: -.6, up: .4, lid: 1.15, blush: .5 }], [4.4, { ...CALM, smile: 1, open: .6, look: -.5, joy: 1, blush: .8 }]]);
    const hop = from === 2 ? Math.abs(Math.sin((t - 3.6) * 7)) * .12 * ease(t, 3.6, 3.9) : 0;
    actorCel(g, 'pinar', .3, 9 - hop, 6.4, pinarCel, { t, face, flow: .06, head: track(t, [[3, .08], [3.6, -.09], [4.4, -.04]]) + (from === 2 ? Math.sin(t * 7) * .03 : 0), pose: from === 1 ? track(t, [[3, PI.calm], [3.4, PI.calm], [4, PI.brace]], settle) : t < 3.65 ? track(t, [[3, PI.brace], [3.65, { ...PI.wave, rh: [62, -150] }]], settle) : Object.assign(PI.wave, { rh: [67 + Math.sin(t * 13) * 5, -158] }) }, L, 9, 0);
    for (let i = 0; i < 4; i++) { const q = ((t - 3.3) * .5 + i / 4) % 1; g.globalAlpha = Math.max(0, Math.sin(q * 3.14)) * ease(t, 3.8, 4.3); heart(g, 2.5 + Math.sin(i * 2 + t) * .4 + i * .2, 4.8 - q * 2, .13 + i * .03, i % 2 ? '#F6C667' : '#f08c9a'); } g.globalAlpha = 1;
  });
  motes(g, W, t, 26, L.warm, 1.5);
  deep(g, cam, 1.5, () => plate(g, W, 'bars'));
};
const cineFirst = film('tirmanis1', 5, [3.3], [.28], [stairsShot(1), cellShot(1)], ['moonSky', 'moonClouds', 'hillsMoon', 'mist', 'stairs', 'cellWall', 'bars']);
const cineSecond = film('tirmanis2', 5, [3.3], [.28], [stairsShot(2), cellShot(2)], ['firstSky', 'firstClouds', 'hillsFar', 'mist', 'stairs', 'cellWall', 'bars']);

'use strict';
/* ---------- 4. Kavuşma: güneş doğar, 14 saniye ---------- */
const MORN = { warm: '255,222,150', a: .28, cool: '120,70,120', c: .3, rim: '#fff3cf', r: .95 };

Object.assign(PLATES, {
  mornSky: [wide(-1, 11), .5, (q, w) => {
    skyWash(q, w, ['#7fa6d6', '#b9c0dc', '#f6cfc0', '#ffdf9e', '#fff6dc'], ['255,246,224', '255,206,180', '170,190,226', '255,226,170']);
    disc(q, -5.6, 4, 9, 7, rg(q, -5.6, 4, 9, 'rgba(255,246,214,.8)', 'rgba(255,216,140,.4)', 'rgba(255,220,150,0)')); disc(q, -5.6, 4, 1.1, 1.1, '#fffdf2');
  }],
  mornClouds: [wide(0, 6), .8, (q, w) => { const c = ['#fffdf4', '#ffd9c4', '#c9a6cc']; cumulus(q, -10, 2.4, 1.4, 4, c); cumulus(q, -1.6, 1.9, 1, 30, c, .9); cumulus(q, 5.4, 2.9, 1.6, 55, c); cumulus(q, 10.8, 1.9, 1.3, 80, c, .9); cumulus(q, 1.8, 4.4, .7, 101, c, .85); }],
  mornHills: [wide(3.2, 6), .6, (q, w) => { washRidge(q, w, 6.1, 1.4, 1.3, '240,206,190', '172,160,196', '255,236,206'); washRidge(q, w, 6.8, .9, 4.4, '196,206,150', '120,150,140', '246,226,176'); for (let i = 0; i < 22; i++) cypress(q, (rnd(i + 5) - .5) * w, 6.8 + rnd(i) * .5, .5 + rnd(i + 2) * .4, i * 9); }],
  roomWall: [wide(-1, 9), .9, (q, w) => {
    q.fillStyle = '#7a4e6a'; q.fillRect(-w / 2, -1, w, 9); stones(q, -w / 2, -1, w / 2, 7.2, ['#b98488', '#a87482', '#c49490', '#98687c', '#b07c84']);
    q.fillStyle = lg(q, -6, 0, 10, 4, 'rgba(255,220,160,.22)', 'rgba(90,46,96,.1)', 'rgba(60,30,84,.5)'); q.fillRect(-w / 2, -1, w, 9);
    opening(q, -3.4, 2.1, .8, 5.5, '#ecc6a8', '#4a2a50');
    line(q, [[-3.4, .9], [-3.4, 5.5]], '#6a4060', .1); line(q, [[-5.5, 3.2], [-1.3, 3.2]], '#6a4060', .1);
    for (let i = 0; i < 16; i++) bush(q, -6 + Math.sin(i * 2) * .2, .6 + i * .34, .26, i * 13, MOSS, i % 3 ? null : '#f08c9a');
    // Sancak, raf ve kitaplar
    fp(q, 'M1.2,1.2 L2.7,1.2 L2.7,4 L1.95,3.5 L1.2,4Z', lg(q, 1.2, 0, 2.7, 0, '#d86a6e', '#8c3a58'), INK, .05); line(q, [[1, 1.2], [2.9, 1.2]], '#F6C667', .1); disc(q, 1.95, 2.3, .36, .36, '#F6C667');
    box(q, 6, 4.3, 3, .16, .03, '#7a4a50'); for (let i = 0; i < 9; i++) box(q, 6.15 + i * .3, 3.6 + rnd(i) * .2, .24, .7 - rnd(i) * .2, .03, ['#c0586a', '#2F7F73', '#F6C667', '#5a5a90'][i % 4]);
    for (const x of [5.4, -7.6]) { fp(q, `M${x - .1},3.5 L${x + .1},3.5 L${x + .06},4.4 L${x - .06},4.4Z`, '#4a2a50'); fp(q, `M${x - .18},3.5 C${x - .3},3 ${x},2.9 ${x},2.5 C${x + .06},2.9 ${x + .3},3 ${x + .18},3.5Z`, '#ffd27a'); disc(q, x, 3.1, 1.4, 1.4, rg(q, x, 3.1, 1.4, 'rgba(255,200,110,.5)', 'rgba(255,180,90,0)')); }
  }],
  roomFloor: [wide(6.9, 4), 1, (q, w) => {
    q.fillStyle = lg(q, -9, 7, 9, 9, '#e2ab90', '#a4708a', '#5c3c68'); q.fillRect(-w / 2, 7.1, w, 4);
    const ys = [7.1, 7.32, 7.66, 8.1, 8.8, 9.8];
    for (let r = 0; r < 5; r++) for (let i = -14; i < 14; i++) { const a = .85 + r * .17, b = a + .17, o = r % 2 * .5; line(q, [[(i + o) * a, ys[r]], [(i + o) * b, ys[r + 1]]], 'rgba(74,42,80,.34)', .025); if (rnd(r * 40 + i) > .6) poly(q, [[(i + o) * a, ys[r]], [(i + 1 + o) * a, ys[r]], [(i + 1 + o) * b, ys[r + 1]], [(i + o) * b, ys[r + 1]]], 'rgba(255,232,196,.13)'); }
    for (const y of ys) line(q, [[-w / 2, y], [w / 2, y]], 'rgba(74,42,80,.34)', .025);
    fp(q, 'M-3.6,7.35 L4.6,7.35 L5.4,8.5 L-4.4,8.5Z', lg(q, -4, 0, 5, 0, '#d8686c', '#9a4060'), 'rgba(246,198,103,.9)', .09); // halı
    fp(q, 'M-2.6,7.3 L.4,7.3 L4,8.6 L-.6,8.6Z', 'rgba(255,236,186,.34)');
  }],
  roomFront: [wide(-1, 11), .3, (q, w, W) => { for (const s of [-1, 1]) { const x = s * (W / 2 + .5); q.fillStyle = lg(q, x - 1, 0, x + 1, 0, ...(s < 0 ? ['#4a2a50', '#4a2a50', '#8c5a6c'] : ['#8c5a6c', '#4a2a50', '#4a2a50'])); q.fillRect(Math.min(x - .9, s * w), -1, 1.8 + Math.abs(s * w - x), 12); } }],
});

// Kafes: arka yarı, ön parmaklıklar açılınca yana toplanır
function cageBack(q) { for (const a of [-1, -.35, .35, 1]) line(q, [[a, 7.55], [a, 3]], '#6a5a86', .08); fp(q, 'M-1.5,7.5 L1.5,7.5 L1.62,7.95 L-1.62,7.95Z', lg(q, -1.5, 0, 1.5, 0, '#d8c6dc', '#8a78a8', '#54447a'), INK, .08); }
function cageFront(q, open) {
  for (const a of [-1.42, 1.42]) { line(q, [[a, 7.7], [a, 3]], LINE, .19); line(q, [[a, 7.7], [a, 3]], '#c8b8d8', .13); }
  for (const a of [-.85, -.28, .28, .85]) { const x = (a + 1.42) * (1 - open * .82) - 1.42; line(q, [[x, 7.7], [x, 3]], LINE, .15); line(q, [[x, 7.7], [x, 3]], '#b8a6cc', .09); }
  fp(q, 'M-1.6,3.1 C-1.5,2 -.5,1.7 0,1.45 C.5,1.7 1.5,2 1.6,3.1Z', lg(q, -1.5, 0, 1.5, 0, '#ecdcec', '#a08cbc', '#5a4880'), INK, .08); line(q, [[-1.55, 3.06], [1.55, 3.06]], '#F6C667', .12); disc(q, 0, 1.4, .13, .13, '#F6C667');
}
// Dost bakışlı hayvanlar: gülen gözler ve ağız
const beam = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 3.5, 5.93); g.strokeStyle = '#2a1a28'; g.lineWidth = .026; g.lineCap = 'round'; g.stroke(); };
const grin = (g, y, w, tongue) => { if (tongue) disc(g, .5, y + .035, .035, .045, '#ee7f8c'); g.beginPath(); g.arc(.5 - w, y, w, .3, 2.8); g.moveTo(.5 + w * 1.95, y + w * .3); g.arc(.5 + w, y, w, .3, 2.8); g.strokeStyle = '#2a1a28'; g.lineWidth = .02; g.stroke(); };
function kindWolf(g, { t }) {
  wolf(g, { t }); poly(g, [[.28, .42], [.3, .28], [.7, .28], [.72, .42], [.5, .36]], '#8796b0'); poly(g, [[.3, .48], [.5, .36], [.7, .48], [.5, .72]], '#eef3fa');
  for (const s of [-1, 1]) { beam(g, .5 + s * .14, .4, .05); disc(g, .5 + s * .2, .47, .035, .02, 'rgba(240,130,140,.5)'); } disc(g, .5, .53, .05, .036, '#1a1220'); grin(g, .575, .045, true);
}
function kindLion(g, { t }) {
  lion(g, { t }); disc(g, .5, .33, .19, .1, '#f0bb5c'); disc(g, .44, .52, .085, .075, '#fff0cc'); disc(g, .56, .52, .085, .075, '#fff0cc'); disc(g, .5, .58, .07, .05, '#fff0cc');
  for (const s of [-1, 1]) { beam(g, .5 + s * .1, .37, .045); disc(g, .5 + s * .17, .46, .035, .024, 'rgba(240,110,100,.45)'); } poly(g, [[.45, .43], [.55, .43], [.5, .49]], '#5a2414'); grin(g, .5, .045, true);
}
function petals(g, W, t, n) {
  for (let i = 0; i < n; i++) {
    const y = (rnd(i) * 10 + t * (.6 + rnd(i + 5))) % 10 - .6, x = (rnd(i + 30) - .5) * W + Math.sin(t + i) * .5, a = t * 2 + i;
    g.beginPath(); g.ellipse(x, y, .11, .06 * Math.abs(Math.cos(a)) + .014, a, 0, 6.29); g.fillStyle = ['#f08c9a', '#F6C667', '#fffaf0', '#ffc2c8'][i % 4]; g.fill();
  }
}
const pop = (g, x, y, a, n, cols) => { for (let i = 0; i < n; i++) { const an = rnd(i) * 6.28, r = (1 - (1 - Math.min(1, a)) ** 3) * (1 + rnd(i + 5) * 2.2); g.globalAlpha = Math.max(0, 1 - a); disc(g, x + Math.cos(an) * r, y + Math.sin(an) * r + a * a * 1.4, .09, .06, cols[i % cols.length]); } g.globalAlpha = 1; };

const REUNION = [
  // Son kilit: ölçer, açar, Pınar koşar
  (g, W, t) => {
    const walk = Math.min(1, t / 1.5), wk = walk * (2 - walk), hack = ease(t, 1.35, 1.7) * (1 - ease(t, 2.75, 3.1)), open = settle(t, 2.6, 3.1), run = ease(t, 3.25, 4.45), sun = ease(t, 2.5, 4.6);
    const cam = { z: 1.02 + ease(t, .4, 5) * .13, fx: .6, fy: 5.4, x: -1.1 + ease(t, 0, 2.2) * 1.5 - run * .5 };
    deep(g, cam, .06, () => plate(g, W, 'mornSky')); deep(g, cam, .2, () => { g.translate(t * .12, 0); plate(g, W, 'mornClouds'); }); deep(g, cam, .35, () => plate(g, W, 'mornHills'));
    deep(g, cam, .82, () => { plate(g, W, 'roomWall'); lit(g, () => fp(g, 'M-5.5,5.5 L-5.5,2.9 Q-5.2,1.2 -3.4,.8 Q-1.9,1 -1.4,2.4 L6.4,8.8 L-1.6,9Z', lg(g, -4.4, 2.6, 2.6, 8.8, 'rgba(255,220,150,.03)', `rgba(255,220,150,${.24 + sun * .14})`, 'rgba(255,214,150,.02)'))); });
    const ex = mix(-W / 2 - 1.2, -.75, wk), px = mix(3.6, 1.3, run), ph = t * 9.5;
    deep(g, cam, 1, () => {
      plate(g, W, 'roomFloor');
      const cg = (key, d) => { g.save(); g.translate(3.6, 0); cel(g, key, [-1.9, 1, 3.8, 7.2], d, MORN, 7.95, .3, open > 0 && t < 3.2 ? 24 : 2); g.restore(); };
      const her = () => actorCel(g, 'pinar', px, 7.8 - Math.abs(Math.sin(ph)) * .16 * Math.sin(run * 3.14), 4.1, pinarCel, {
        t, ph, run: Math.sin(run * 3.14), flow: .05 + Math.sin(run * 3.14) * .75, head: track(t, [[0, .05], [.8, -.08], [3, -.04], [4.5, -.1]]),
        pose: track(t, [[0, PI.brace], [2.5, PI.brace], [3, PI.scared], [3.5, PI.reach], [4.2, PI.reach], [4.75, PI.hold]], settle),
        face: track(t, [[0, { ...CALM, worry: .6, look: -.8, lid: 1.1 }], [1, { ...CALM, smile: .8, look: -.8, lid: 1.15, worry: .3 }], [2.6, { ...CALM, smile: .7, look: -.7, up: -.2 }], [2.95, { ...CALM, smile: 1, open: .7, look: -.8, lid: 1.25 }], [4.5, { ...CALM, smile: 1, open: .5, look: -.9, up: .4, blush: .6 }]]),
      }, MORN, 7.85);
      const him = () => actorCel(g, 'emrah', ex, 7.8, 4.55, emrahCel, {
        t, prop: hack > .5 ? 'scan' : t > 2.6 ? 'tek' : '', flow: -.12 - (1 - wk) * .6, head: track(t, [[0, .02], [1.6, .08], [2.9, -.04], [4.5, .07]]),
        pose: walk < 1 ? blend(stride(ph, 24, 14, .1), EM.stand, ease(t, 1.1, 1.5)) : track(t, [[1.5, EM.stand], [1.8, { ...EM.scan, rh: [66, -138] }], [2.75, { ...EM.scan, rh: [66, -138] }], [3.15, EM.stand], [3.7, { ...EM.open, lh: [-56, -118], rh: [64, -124] }], [4.75, { ...EM.open, rh: [56, -98] }]], settle),
        face: track(t, [[0, { ...CALM, fierce: .5, look: .8 }], [1.8, { ...CALM, fierce: .55, look: .8, up: -.1, lid: .85 }], [2.65, { ...CALM, fierce: .4, look: .8, lid: .9 }], [3, { ...CALM, smile: 1, open: .5, look: .9, lid: 1.15 }], [4.5, { ...CALM, smile: 1, open: .3, look: .9, up: -.3, blush: .5 }]]),
      }, MORN, 7.85);
      cg('cageB', cageBack); if (run < .12) { her(); cg('cageF', q => cageFront(q, open)); him(); } else { cg('cageF', q => cageFront(q, open)); her(); him(); }
      // Elektronik kilit
      const lx = 2.18, ly = 5.5 + Math.max(0, t - 2.75) ** 2 * 9;
      if (ly < 7.8) { g.save(); g.translate(lx, ly); g.rotate(Math.max(0, t - 2.75) * 3); box(g, -.25, -.3, .5, .62, .08, LINE); box(g, -.2, -.25, .4, .52, .06, '#5a5a80'); disc(g, 0, -.06, .11, .11, t > 2.6 ? '#8ff0a8' : '#ff7a6a'); g.restore(); halo(g, lx, ly, .8, t > 2.6 ? '140,255,170' : '255,110,90', .6); }
      if (hack > .5 && t < 2.6) { lit(g, () => { for (let k = 0; k < 3; k++) { const P = []; for (let i = 0; i <= 7; i++) P.push([mix(ex + 2.1, lx, i / 7), mix(4.2, 5.4, i / 7) + (i % 7 ? (rnd(Math.floor(t * 18) + i * 7 + k * 31) - .5) * .5 : 0)]); line(g, P, k ? 'rgba(150,240,230,.55)' : '#fffaf0', k ? .07 : .04); } }); halo(g, lx, 5.4, 1.5, '150,240,230', .45); }
      if (t > 2.6 && t < 3.7) pop(g, lx, 5.4, t - 2.6, 30, ['#F6C667', '#fff1d6', '#8ff0c8']);
      if (run > .9) for (let i = 0; i < 5; i++) { const q = ((t - 4.3) * .9 + i / 9) % 1; g.globalAlpha = Math.max(0, Math.sin(q * 3.14)); heart(g, (i - 2) * .5 + .1, 3.6 - q * 1.6, .15 + rnd(i) * .08, i % 2 ? '#F6C667' : '#f0707e'); } g.globalAlpha = 1;
    });
    halo(g, -3.8, 3.6, 6, '255,216,140', .08 + sun * .1); motes(g, W, t, 30, '255,232,180', 1.5);
    deep(g, cam, 1.7, () => plate(g, W, 'roomFront'));
  },
  // Yakın plan: Pınar steteskopla kalbini dinler
  (g, W, t) => {
    const cam = { z: 1.5 + ease(t, 4.6, 9.4) * .16, fx: -1.6, fy: 3.6, x: ease(t, 4.6, 9.2) * .5 }, near = { z: 1 + ease(t, 4.6, 9.4) * .09, fx: 0, fy: 4, x: 0 }, beat = Math.max(0, Math.sin(t * 9)) ** 6, laugh = ease(t, 7.1, 7.5);
    deep(g, cam, .5, () => { plate(g, W, 'mornSky'); g.translate(t * .1, 0); plate(g, W, 'mornClouds'); }); deep(g, cam, .7, () => plate(g, W, 'mornHills')); deep(g, cam, 1, () => plate(g, W, 'roomWall'));
    g.fillStyle = lg(g, -W / 2, 0, W / 2, 6, 'rgba(255,214,150,.24)', 'rgba(230,140,130,.14)'); g.fillRect(-W, -2, W * 2, 14); halo(g, -3.6, 3.4, 7, '255,214,140', .2);
    deep(g, near, 1, () => {
      g.save(); g.translate(-1.95, 11.2);
      cel(g, 'emrah', [-4, -10.4, 7.6, 8.4], q => { q.scale(.0445, .0445); emrahCel(q, {
        t, pose: { ...EM.open, rh: [50, -84] }, flow: -.08, head: track(t, [[5, .04], [6.2, .1], [7, -.05], [7.8, .09]]) + laugh * Math.sin(t * 9) * .015,
        face: track(t, [[5, { ...CALM, smile: .7, look: .9, up: -.4, blush: .5 }], [6.1, { ...CALM, smile: .8, look: .9, up: -.6, worry: .4, blush: .9 }], [6.8, { ...CALM, smile: .7, look: -.5, up: .6, worry: .5, blush: 1 }], [7.6, { ...CALM, smile: 1, open: .45, look: .8, up: -.3, blush: 1 }], [8.4, { ...CALM, smile: 1, open: .5, look: .6, joy: 1, blush: 1 }]]),
      }); }, MORN); g.restore();
      g.save(); g.translate(1.75, 11.1);
      cel(g, 'pinar', [-4, -9.2, 7, 7.3], q => { q.scale(.0415, .0415); pinarCel(q, {
        t, listen: true, pose: PI.listen, flow: .04, head: track(t, [[5, -.05], [5.9, -.15], [6.8, -.12], [7.5, .05], [8.5, -.1]]) + laugh * Math.sin(t * 9 + 1) * .02,
        face: track(t, [[5, { ...CALM, smile: .5, look: -.8, up: -.4 }], [5.8, { ...CALM, smile: .7, look: -.8, up: -.6, lid: .6 }], [6.6, { ...CALM, smile: .8, look: -.9, up: .4, lid: 1.2, open: .2 }], [7.4, { ...CALM, smile: 1, open: .7, look: -.7, joy: 1, blush: .8 }], [8.4, { ...CALM, smile: 1, open: .4, look: -.9, up: .4, blush: 1 }]]),
      }); }, MORN); g.restore();
      halo(g, -1.5, 5.7, 1 + beat * .8, '255,130,130', .3 + beat * .4); heart(g, -1.62, 5.35 - beat * .05, .16 + beat * .13, '#ee5f74');
    });
    for (let i = 0; i < 14; i++) { const q = (t * .2 + rnd(i)) % 1; g.globalAlpha = Math.max(0, Math.sin(q * 3.14)) * .85; heart(g, (rnd(i + 20) - .5) * W * .8 + Math.sin(t + i) * .3, 8 - q * 7.4, .12 + rnd(i) * .15, i % 3 ? '#f0707e' : '#F6C667'); } g.globalAlpha = 1;
    motes(g, W, t, 26, '255,236,190', 2);
  },
  // Yeni sabah: herkes dost
  (g, W, t) => {
    const cam = { z: 1.16 - ease(t, 8.7, 13.6) * .13, fx: 0, fy: 5.6, x: .8 - ease(t, 8.6, 13) * .8 }, hop = u => Math.abs(Math.sin((t - u) * 5.5)) * ease(t, 10.9, 11.2) * (1 - ease(t, 12.6, 13)) * .32, joy = ease(t, 10.6, 11);
    deep(g, cam, .05, () => { plate(g, W, 'mornSky'); lit(g, () => { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + t * .05, w = .09 + rnd(i) * .07; poly(g, [[-5.6, 4], [-5.6 + Math.cos(a - w) * 17, 4 + Math.sin(a - w) * 17], [-5.6 + Math.cos(a + w) * 17, 4 + Math.sin(a + w) * 17]], 'rgba(255,232,170,.06)'); } }); });
    deep(g, cam, .16, () => { g.translate((t - 11) * .2, 0); plate(g, W, 'mornClouds'); }); deep(g, cam, .3, () => plate(g, W, 'mornHills'));
    deep(g, cam, .4, () => drakeCel(g, 'drake', mix(9.6, 4.9, ease(t, 8.8, 11.4)) + Math.cos(t * .9) * .4, 3.1 + Math.sin(t * 1.5) * .3, 3.7, { t, speed: 5, open: .12 + joy * .3 }, MORN, 1, Math.sin(t * 1.5) * .06));
    deep(g, cam, .45, () => { g.save(); g.translate(t * .2, 5.2); g.globalAlpha = .7; plate(g, W, 'mist'); g.restore(); });
    deep(g, cam, .65, () => plate(g, W, 'garden')); deep(g, cam, .9, () => plate(g, W, 'balustrade')); deep(g, cam, 1, () => plate(g, W, 'terraceFloor'));
    g.fillStyle = lg(g, -W / 2, 0, W / 2, 5, 'rgba(255,226,170,.22)', 'rgba(255,206,160,.1)'); g.fillRect(-W, 4.4, W * 2, 6);
    deep(g, cam, 1, () => {
      const b = k => 1 + Math.sin(t * 2.4 + k) * .012;
      cel(g, 'friends', [-7.4, 1.6, 14.8, 6.7], q => { small(q, -5 + Math.sin(t * .7) * .5, 3.4 + Math.cos(t) * .25, 1.2, (h, o) => { eagle(h, o); disc(h, .5, .285, .13, .05, '#fbf7ef'); for (const s of [-1, 1]) beam(h, .5 + s * .07, .31, .032); poly(h, [[.44, .34], [.56, .34], [.53, .43], [.5, .49], [.47, .43]], '#ffb52e'); }, { t }); small(q, -4.3, 7.75 - hop(.3) * .7, 1.9 * b(0), kindWolf, { t }); small(q, 4.35, 7.8 - hop(.5) * .6, 2.1 * b(2), kindLion, { t }); }, MORN, 7.8, .4, 16);
      const flow = -.16 - Math.sin(t * 1.4) * .06, H = hop(0);
      actorCel(g, 'pinar', 1.15, 7.6 - H, 4.1, pinarCel, {
        t, flow: -flow * .6, head: track(t, [[9, -.07], [10.4, -.02], [11.4, -.06], [12.8, -.13]]) + joy * Math.sin(t * 5.5) * .025, pose: t < 11.1 ? track(t, [[9, PI.hold], [10.7, PI.hold], [11.1, { ...PI.wave, lh: PI.hold.lh }]], settle) : Object.assign(PI.wave, { lh: PI.hold.lh, rh: [54 + Math.sin(t * 11) * 7, -164] }),
        face: track(t, [[9, { ...CALM, smile: 1, open: .2, look: -.9, up: .4, blush: .7 }], [10.4, { ...CALM, smile: 1, open: .4, look: -.6, blush: .7 }], [11, { ...CALM, smile: 1, open: .75, look: .1, joy: 1, blush: .8 }], [12.6, { ...CALM, smile: 1, open: .4, look: -.6, up: .3, blush: .9 }]]),
      }, MORN, 7.65);
      actorCel(g, 'emrah', -1.35, 7.6 - H, 4.55, emrahCel, { prop: 'tek', 
        t, flow, head: track(t, [[9, .06], [10.4, 0], [12.8, .09]]) + joy * Math.sin(t * 5.5 + .6) * .02, pose: track(t, [[9, { ...EM.open, rh: [57, -100] }], [10.8, { ...EM.open, rh: [57, -100] }], [11.2, { ...EM.cheer, lb: -.7, lh: [-54, -190], rh: [57, -100], rb: -1 }]], settle),
        face: track(t, [[9, { ...CALM, smile: 1, open: .15, look: .9, up: -.3, blush: .4 }], [10.6, { ...CALM, smile: 1, open: .35, look: .4 }], [11.1, { ...CALM, smile: 1, open: .65, look: 0, joy: 1, blush: .5 }], [12.7, { ...CALM, smile: 1, open: .35, look: .8, up: -.2, blush: .6 }]]),
      }, MORN, 7.65);
      const s = .3 + Math.sin(t * 6) * .025; halo(g, .1, 2.6, 1.3, '255,170,160', .5); g.save(); g.globalAlpha = ease(t, 9.3, 9.8); heart(g, .1, 2.6 + Math.sin(t * 3) * .07, s, '#ee5f74'); heart(g, .04, 2.54 + Math.sin(t * 3) * .07, s * .5, 'rgba(255,220,210,.45)'); g.restore();
      for (const u of [11, 11.7, 12.3]) if (t > u && t < u + 1) pop(g, u === 11.7 ? 4.6 : u === 11 ? -4.6 : 0, 2.9, t - u, 26, ['#F6C667', '#f08c9a', '#8fd0b8', '#fffaf0']);
    });
    petals(g, W, t, 40); halo(g, -5.4, 4, 7, '255,214,140', .14); motes(g, W, t, 22, '255,246,210', 2);
    deep(g, cam, 1.7, () => plate(g, W, 'pillars'));
  },
];
const cineReunion = film('kavusma', 14, [5, 9], [.35, .4], REUNION, ['mornSky', 'mornClouds', 'mornHills', 'roomWall', 'roomFloor', 'roomFront', 'mist', 'garden', 'balustrade', 'terraceFloor', 'pillars']);

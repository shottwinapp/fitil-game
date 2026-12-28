'use strict';
/* 10. bölüm, Son nefes: kulenin damında Baba Ejderha. Nefes, ateş yağmuru ve havadan konma; canı azaldıkça sıklaşır. Konunca yorulur, sıra Emrah'tadır */
function roofBack(g, w, h, t) { // geceden sabaha dönen gökyüzü ve aşağıdaki bulutlar
  g.fillStyle = lg(g, 0, 0, 0, h, '#1c1c56', '#4a3a86', '#a8649a', '#f0a07a'); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) disc(g, rnd(i) * w, rnd(i + 50) * h * .6, t * (.02 + rnd(i + 9) * .04), t * (.02 + rnd(i + 9) * .04), '#fff4d8');
  for (let i = 0; i < 46; i++) { const p = i / 46, x = rnd(i + 3) * w, y = h * (.5 + p * .55); for (let k = 0; k < 4; k++) disc(g, x + (k - 1.5) * t * .9, y + rnd(i * 4 + k) * t * .4, t * (.7 + rnd(i + k) * .5), t * .45, ['rgba(92,70,146,.55)', 'rgba(158,98,158,.5)', 'rgba(238,166,150,.5)'][Math.floor(p * 3)]); }
}
function roofGround(g) {
  hallGround(g, 'roof');
  g.save(); g.translate(COLS / 2, ROWS / 2); for (const [r, c, l] of [[2.5, 'rgba(255,216,130,.5)', .07], [2.2, 'rgba(255,216,130,.35)', .04]]) { g.beginPath(); g.ellipse(0, 0, r, r * .8, 0, 0, 6.29); g.strokeStyle = c; g.lineWidth = l; g.stroke(); } g.restore(); // damdaki güneş kakması
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ((!x || !y || x === COLS - 1 || y === ROWS - 1) && (x + y) % 2) { box(g, x + .08, y + .06, .84, .8, .06, '#241d42'); box(g, x + .13, y + .1, .74, .6, .05, '#b9afd2'); box(g, x + .18, y + .14, .64, .22, .04, '#e6def0'); } // mazgallar
}
function roofBox(g, s) { // kırılabilenler: moloz, sandık, saksı
  if (s === 1) return bridgeBox(g, 1);
  disc(g, .5, .88, .44, .1, 'rgba(14,8,34,.5)');
  if (s === 0) { for (const [x, y, w, h, c] of [[.06, .58, .44, .32, '#877cac'], [.48, .6, .46, .3, '#766a9c'], [.22, .32, .5, .32, '#9d92be'], [.36, .1, .32, .26, '#b9afd2']]) { box(g, x, y, w, h, .07, '#241d42'); box(g, x + .035, y + .035, w - .07, h - .08, .05, c); box(g, x + .07, y + .06, w * .5, .05, .02, 'rgba(255,255,255,.35)'); } return; }
  poly(g, [[.2, .5], [.8, .5], [.7, .92], [.3, .92]], '#241d42'); poly(g, [[.26, .55], [.74, .55], [.66, .87], [.34, .87]], '#c9704a'); box(g, .14, .44, .72, .14, .04, '#241d42'); box(g, .18, .47, .64, .08, .03, '#e8986a'); for (const [x, y] of [[.3, .32], [.5, .2], [.7, .32], [.42, .38], [.6, .4]]) { disc(g, x, y, .14, .12, '#241d42'); disc(g, x, y, .11, .09, '#5a9a7c'); disc(g, x, y - .02, .055, .05, '#f5a8bc'); }
}
LANDS.roof = { ground: roofGround, back: roofBack, bush: roofBox, step: roofStep, glow: '220,214,255,.36', dust: '#b9afd2' };

/* ---------- Baba Ejderha ---------- */
const FLY = 2.7, LANDING = 1.35; // havada kaldığı süre; iniş yerinin işaretlendiği an
const airOf = b => b.up > LANDING ? Math.min(1, (FLY - b.up) / .7) ** 2 * 12 : Math.min(1, b.up / .45) ** 2 * 12;
const fatherHits = (b, x, y) => !(b.up > .06) && Math.hypot(b.x - x, b.y - y) < FOES.father.reach;
const TRICKS = [['breath', 'rain'], ['swoop', 'breath', 'rain'], ['swoop', 'cross', 'swoop', 'rain']]; // canı azaldıkça
function stepFather(b, kind, dt) {
  if (b.up > 0) {
    const before = b.up; b.up -= dt;
    if (before > LANDING && b.up <= LANDING) { // Emrah'ın olduğu yere konacak
      const x = Math.round(player.x), y = Math.round(player.y); Object.assign(b, { x, y, fx: x, fy: y, tx: x, ty: y });
      for (const [dx, dy] of [[0, 0], ...DIRS]) if (!isWall(x + dx, y + dy)) spores.push({ x: x + dx, y: y + dy, t: LANDING + SPORE_LIVE * .5, warn: LANDING - SPORE_LIVE * .5, by: b, dir: [0, 0] });
    }
    if (b.up <= 0) { b.tired = kind.tired; b.rest = kind.tired + .8; tone(90, 30, .6, 'sawtooth', .3); buzz(90); burst(b.x, b.y, '#d8cfe8', 18); }
    return true;
  }
  if (b.tired > 0) { b.tired -= dt; return true; }
  if (b.roar > 0) { b.roar -= dt; return true; }
  if (blowing(b, dt)) return true;
  if (b.den && !denWakes(b)) return false;
  if (b.rest > 0 || player.safe > 0) return false;
  const phase = b.hp > 4 ? 0 : b.hp > 2 ? 1 : 2, list = TRICKS[phase], trick = list[(b.turn = (b.turn ?? -1) + 1) % list.length], hiss = kind.hiss - phase * .12;
  if (trick === 'swoop') { b.up = FLY; growl(.26, .8, 1); return true; }
  if (trick === 'rain') { b.roar = 1; b.rest = kind.rest - phase * .3 + 1; growl(.3, 1, .7); castSpores(); return true; }
  if (trick === 'cross') { b.dx = 0; b.dy = 1; for (const d of DIRS) inhale(b, d, hiss + .3, 9); return true; }
  const dx = player.x - b.x, dy = player.y - b.y; inhale(b, Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1], hiss, 7, true); return true;
}
function roofStep() { // baba yenilince yavrular kaçar
  if (foes.length && !foes.some(b => b.type === 'father')) { for (const b of foes) burst(b.x, b.y, '#ffc07a', 10); foes = []; spores = []; sfx.door(); }
}

/* ---------- Bölüm öncesi film ---------- */
Object.assign(PLATES, {
  roofTop: [wide(-1, 12), 1, (q, w) => {
    for (const [x, r, h] of [[-9.6, 1.1, 5.2], [10, 1.2, 5.6]]) { spire(q, x, 7, r, h - 1.4, 2.1, true); } // yan kuleler
    fp(q, `M${-w / 2},6.5 L${w / 2},6.5 L${w / 2},11 L${-w / 2},11Z`, lg(q, 0, 6.5, 0, 9, '#b9afd2', '#877cac', '#4c4470'), LINE, .06);
    for (let i = -14; i < 15; i++) { const x = i * 1.2; box(q, x - .42, 5.7 + (i % 2 ? .0 : .42), .84, i % 2 ? 1 : .6, .06, LINE); box(q, x - .37, 5.75 + (i % 2 ? .0 : .42), .74, i % 2 ? .88 : .48, .05, i % 2 ? '#a79bc6' : '#8f84b2'); if (i % 2) box(q, x - .32, 5.8, .64, .14, .04, '#efe6f6'); }
    for (let i = -16; i < 17; i++) line(q, [[i * .9, 6.7], [i * 1.7, 11]], 'rgba(36,29,66,.28)', .04); for (const y of [6.98, 7.45, 8.1, 9]) line(q, [[-w / 2, y], [w / 2, y]], 'rgba(36,29,66,.28)', .04);
    for (let i = 0; i < 26; i++) { const x = (rnd(i) - .5) * w, y = 7 + rnd(i + 9) * 1.8; box(q, x, y, .2 + rnd(i + 2) * .3, .1, .04, 'rgba(36,29,66,.35)'); }
  }],
});
const roofShot = (g, W, t, cam, draw) => { deep(g, cam, .05, () => plate(g, W, 'firstSky')); deep(g, cam, .15, () => { g.translate(t * .25, 0); plate(g, W, 'firstClouds'); }); deep(g, cam, 1, () => { plate(g, W, 'roofTop'); draw(); }); motes(g, W, t, 18, '255,190,120', 1.8); };
function caged(g, x, t, face) { // kafesteki Pınar
  const at = (name, d) => { g.save(); g.translate(x, -.55); cel(g, name, [-1.9, 1, 3.8, 7.2], d, SUN, 7.95, .3); g.restore(); };
  at('kafesArka', cageBack); actorCel(g, 'pinar', x, 7.1, 3.5, pinarCel, { t, flow: .1, pose: Math.sin(t * 2) > 0 ? PI.reach : PI.brace, face }, SUN, 7.2); at('kafesOn', q => cageFront(q, 0));
}
const ROOF_SHOTS = [
  (g, W, t) => { // dama çıkar, Pınar kafeste; Baba Ejderha önüne konar
    const x = mix(-8.4, -4.8, ease(t, -.6, 1.9)), y = mix(-4, 5.2, settle(t, 1.2, 2.3));
    roofShot(g, W, t, { z: 1.02, fx: 0, fy: 6, x: t > 2.15 && t < 2.6 ? Math.sin(t * 60) * .1 : 0 }, () => { caged(g, 6.6, t, { ...CALM, worry: .8, open: .4, look: -1, lid: 1.2 }); if (t > 1.1) drakeCel(g, 'baba', 1.6, y, 7, { t, speed: 7, tone: 'jade', open: t > 2.3 ? 1 : 0 }, SUN);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.5, pose: t < 1.85 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, up: .3, fierce: ease(t, 2, 2.6) * .8, lid: 1.1 } }, SUN, 7.9); });
  },
  (g, W, t) => { // nefes alır, geniş üfler; Emrah kenara çekilir
    const inh = ease(t, 3.2, 4.1), fire = ease(t, 4.2, 4.4) * (1 - ease(t, 5.2, 5.6)), x = mix(-2, -6.7, ease(t, 3.8, 4.25));
    roofShot(g, W, t, { z: 1.05, fx: 1, fy: 5, x: fire > .2 ? Math.sin(t * 60) * .05 : 0 }, () => { drakeCel(g, 'baba', 4.1, 4.4, 7 * (1 + inh * .06 * (1 - fire)), { t, speed: 6, tone: 'jade', open: fire > .1 ? 1 : inh * .35 }, SUN); if (inh > .15 && fire < .1 && t < 4.4) alertMark(g, .1, 2.7, 1.7);
      if (fire > .05) { g.save(); g.translate(.9, 3.5); g.rotate(-.62); filmFire(g, 0, 0, 330 * fire, t, .0165); g.restore(); }
      actorCel(g, 'emrah', x, 7.9, 3.6, emrahCel, { t, flow: .5 * (1 - fire), pose: t > 3.8 && t < 4.25 ? stride(-t * 13, 30, 18, -.2) : track(t, [[2.9, EM.stand], [4.25, EM.stand], [4.5, EM.crouch], [5.3, EM.crouch], [5.7, EM.stand]], settle), face: { ...CALM, look: 1, up: .3, worry: .8, open: fire * .5, lid: 1.2 } }, SUN, 7.9); });
  },
  (g, W, t) => { // havalanır, işaretli yere konar; Emrah kaçar
    const mark = ease(t, 6.3, 6.6), y = t < 6.9 ? mix(3.6, -6, ease(t, 5.8, 6.4)) : mix(-6, 5.5, ease(t, 7.2, 7.55)), hit = t > 7.5, x = mix(.4, -4.6, ease(t, 6.7, 7.3));
    roofShot(g, W, t, { z: 1.02, fx: 0, fy: 6, x: hit && t < 7.9 ? Math.sin(t * 70) * .12 : 0 }, () => { if (mark > 0 && !hit) { const p = 1.7 + Math.sin(t * 16) * .1; for (const [k, c] of [[1, 'rgba(255,70,50,.45)'], [.6, 'rgba(255,200,120,.5)']]) disc(g, 1, 7.7, p * k * 1.5, p * k * .36, c); }
      drakeCel(g, 'baba', t < 6.9 ? 3.2 : 1.6, y, 6.6, { t, speed: hit ? 1.4 : 11, tone: 'jade', open: hit ? .15 : .6 }, SUN); if (hit) { const p = (t - 7.5) / .7; if (p < 1) { g.globalAlpha = 1 - p; for (let i = 0; i < 9; i++) disc(g, 1.2 + (i - 4) * (.6 + p * .8), 7.7 - p * .5, .5, .3, '#d8cfe8'); g.globalAlpha = 1; } for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; star5(g, -.6 + Math.cos(a) * .9, 3.1 + Math.sin(a) * .25, .2); } }
      actorCel(g, 'emrah', x, 7.9, 3.6, emrahCel, { t, flow: .5, pose: t > 6.7 && t < 7.3 ? stride(-t * 14, 32, 18, -.25) : track(t, [[5.8, EM.stand], [7.3, EM.stand], [7.6, EM.fall], [8.2, EM.stand]], settle), face: { ...CALM, look: 1, up: hit ? 0 : .8, worry: hit ? 0 : .9, smile: hit ? .7 : 0, open: hit ? 0 : .4, lid: 1.2 } }, SUN, 7.9); });
  },
  (g, W, t) => { // yorgun ejderhanın yanına bomba; sonra meydan okur
    const b = t - 10.4, x = track(t, [[8.7, -5], [9.35, -2.1], [9.65, -2.1], [10.2, -5.2]]);
    roofShot(g, W, t, { z: 1.05, fx: 0, fy: 6, x: b > 0 && b < .4 ? Math.sin(t * 70) * .1 : 0 }, () => { caged(g, 6.9, t, { ...CALM, smile: b > .2 ? 1 : .2, open: .3, look: -1, lid: 1.15 }); drakeCel(g, 'baba', 2.4, 5.4 + (b > 0 ? -Math.sin(Math.min(1, b * 2) * 3.14) * .5 : 0), 6.6, { t, speed: b > 0 ? 9 : 1.4, tone: 'jade', open: b > 0 ? 1 : .15, hurt: b > 0 && b < .3 ? 1 : 0 }, SUN); if (b < 0) for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; star5(g, .2 + Math.cos(a) * .9, 3 + Math.sin(a) * .25, .2); }
      if (t > 9.5 && b < 0) filmBomb(g, -.7, 7.5, .34, -b / .9); filmBoom(g, -.2, 6.7, b / .9, 2.2, ['#ffb84d', '#7fe6b4', '#fff3cf']);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.4, pose: t < 9.35 ? stride(t * 11, 28, 16, .2) : t < 9.65 ? EM.crouch : t < 10.2 ? stride(-t * 12, 26, 14, -.1) : track(t, [[10.2, EM.stand], [10.9, EM.stand], [11.3, EM.cheer]], settle), face: { ...CALM, look: 1, fierce: .8, smile: b > .4 ? .6 : 0, open: b > .5 ? .4 : 0 } }, SUN, 7.9); });
  },
];
const cineRoof = film('dam', 13, [2.9, 5.8, 8.7], [.2, .14, .18], ROOF_SHOTS, [...SKY, 'roofTop']);
STAGE_FILMS.stage10 = { dur: Infinity, end: 13, draw: cineRoof, at: [0, 2.9, 5.8, 8.7], song: () => songTale(36, [[2.1, 0, .6, 'drum', 1], [2.3, 260, .6, 'roar', .6], [3.2, 480, 1, 'breath', .25], [4.2, 1100, 1.2, 'breath', .7], [5.9, 900, .6, 'breath', .4], [7.5, 0, .8, 'drum', 1], [10.4, 0, .7, 'drum', 1], [10.4, 700, .8, 'breath', .5], [10.6, 330, 1, 'roar', .5]]) };

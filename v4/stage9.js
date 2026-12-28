'use strict';
/* 9. bölüm, Ateş bacayı sardı: şatonun ocağı, alev püsküren bacalar, nefes alıp ateş üfleyen yavru ejderhalar, bütün bacaları taşıran anne ve film */
SCALES.rose = ['#ffb3c4', '#c93f6a', '#7a1f4a', '#3a1030', '#ffe2a8', '#e08a4a', '#ff9ab0', '#7a2450'];
function forgeGround(g) {
  hallGround(g, 'forge');
  for (let i = 0; i < 26; i++) { const x = 1.2 + rnd(i + 4) * (COLS - 2.4), y = 1.2 + rnd(i + 60) * (ROWS - 2.4), P = [[x, y]]; if (isWall(Math.floor(x), Math.floor(y))) continue; for (let k = 1; k < 4; k++) P.push([x + k * .16, y + (rnd(i * 5 + k) - .5) * .3]); line(g, P, 'rgba(255,90,40,.35)', .07); line(g, P, '#ffb04a', .025); } // kızgın çatlaklar
  for (const [x, y] of level.vents || []) { disc(g, x + .5, y + .5, .72, .6, rg(g, x + .5, y + .5, .72, 'rgba(255,120,50,.45)', 'rgba(255,90,40,0)')); disc(g, x + .5, y + .52, .46, .44, '#170d14'); for (let i = 0; i < 10; i++) { const a = i * .628; disc(g, x + .5 + Math.cos(a) * .4, y + .5 + Math.sin(a) * .39, .085, .08, i % 2 ? '#93686a' : '#6b4a50'); } }
}
function forgeBox(g, s) { // kırılabilenler: kömür yığını, çöp ateşi sepeti, fıçı
  if (s === 1) return bridgeBox(g, 0);
  disc(g, .5, .88, .44, .1, 'rgba(8,4,10,.5)');
  if (s === 0) { for (const [x, y, r] of [[.24, .74, .19], [.76, .74, .19], [.5, .76, .22], [.36, .5, .2], [.65, .5, .19], [.5, .28, .18]]) { const P = Array.from({ length: 7 }, (_, i) => [x + Math.cos(i * .9 + x * 9) * r, y + Math.sin(i * .9 + x * 9) * r * .88]); poly(g, P, '#0f0a14'); poly(g, P.map(([a, b]) => [x + (a - x) * .8, y + (b - y) * .8]), '#4a4258'); poly(g, [[x - r * .5, y - r * .1], [x - r * .1, y - r * .55], [x + r * .25, y - r * .2]], '#8a80a0'); } for (const [x, y] of [[.42, .64], [.6, .64], [.5, .42]]) { disc(g, x, y, .06, .045, '#ff6a2b'); disc(g, x, y, .03, .022, '#ffe08a'); } return; }
  poly(g, [[.1, .42], [.9, .42], [.78, .9], [.22, .9]], '#170d14'); poly(g, [[.16, .47], [.84, .47], [.74, .85], [.26, .85]], '#d9531f'); for (const k of [.3, .5, .7]) line(g, [[k, .44], [.5 + (k - .5) * .7, .88]], '#170d14', .06); line(g, [[.18, .66], [.82, .66]], '#170d14', .06);
  poly(g, [[.16, .44], [.24, .16], [.36, .3], [.5, .02], [.64, .3], [.76, .16], [.84, .44]], '#ff7a2b'); poly(g, [[.32, .44], [.42, .26], [.5, .16], [.58, .26], [.68, .44]], '#ffe08a'); box(g, .06, .4, .88, .09, .03, '#4a333e');
}
LANDS.forge = { ground: forgeGround, back: (g, w, h, t) => hallBack(g, w, h, t, 'forge'), bush: forgeBox, glow: '255,190,120,.42', dust: '#ff9a4c' };

/* ---------- Ateş nefesi: nefes alırken üfleyeceği kareler kızarır, sonra yanar (spores) ---------- */
function breathCells(b, [dx, dy], reach, wide) {
  const out = [];
  for (let i = 1; i <= reach; i++) {
    const x = b.fx + dx * i, y = b.fy + dy * i; if (isWall(x, y)) break; out.push([x, y]);
    if (wide && i > 1) for (const s of [-1, 1]) if (!isWall(x + dy * s, y + dx * s)) out.push([x + dy * s, y + dx * s]);
    if (crystals.has(key(x, y))) break; // çalı ateşi keser
  }
  return out;
}
function inhale(b, dir, time, reach, wide) { [b.dx, b.dy] = dir; b.hiss = time; b.blow = 0; for (const [x, y] of breathCells(b, dir, reach, wide)) spores.push({ x, y, t: time + SPORE_LIVE, warn: time, by: b, dir }); tone(180, 620, time * .9, 'sawtooth', .05); }
const calmFire = b => { spores = spores.filter(q => q.by !== b); }; // yenilen ejderhanın ateşi söner
function blowing(b, dt) { // true: nefes alıyor ya da üflüyor
  if (b.hiss > 0) { if ((b.hiss -= dt) <= 0) { b.blow = SPORE_LIVE; b.rest = FOES[b.type].rest; hissSound(.22, .6, 0); tone(120, 50, .5, 'sawtooth', .12); } return true; }
  return b.blow > 0 && ((b.blow -= dt), true);
}
function stepWhelp(b, kind, dt) {
  if (blowing(b, dt)) return true;
  if (b.rest > 0 || player.safe > 0 || Math.hypot(player.x - b.x, player.y - b.y) > kind.sees) return false;
  const aim = sight(b); if (!aim) return false;
  inhale(b, aim, kind.hiss, kind.reachFire); return true;
}
function stepMother(b, kind, dt) {
  if (b.roar > 0) { b.roar -= dt; return true; }
  if (b.hiss > 0 || b.blow > 0) return stepWhelp(b, kind, dt);
  if ((b.cast -= dt) <= 0 && player.safe <= 0) { b.cast = kind.calm; b.roar = 1.2; growl(.3, 1.2, 1); buzz(60); boilVents(b); return true; }
  return stepWhelp(b, kind, dt);
}
const BOIL = 1.6;
function boilVents(by) { // bütün bacalar birden taşar, çevrelerindeki kareleri de yakar
  const done = new Set();
  for (const [x, y] of level.vents) for (const [dx, dy] of [[0, 0], ...DIRS]) { const a = x + dx, c = y + dy, k = key(a, c); if (isWall(a, c) || crystals.has(k) || done.has(k)) continue; done.add(k); spores.push({ x: a, y: c, t: BOIL + SPORE_LIVE, warn: BOIL, by, dir: [0, 0] }); }
}
function drawHeat(g, q) { // kızaran, sonra yanan kare
  if (q.t > SPORE_LIVE) { const p = 1 - (q.t - SPORE_LIVE) / q.warn; g.globalAlpha = .28 + p * .4 + Math.sin(clock * 22) * .08; box(g, .05, .05, .9, .9, .16, '#ff4a26'); g.globalAlpha = 1; g.strokeStyle = '#ffd98a'; g.lineWidth = .05; g.strokeRect(.5 - .42 * p, .5 - .42 * p, .84 * p, .84 * p); return; }
  const k = Math.min(1, q.t * 4), f = Math.sin(clock * 34 + q.x * 3 + q.y) * .07; g.globalAlpha = k;
  box(g, 0, 0, 1, 1, .22, '#e4482a'); for (let i = 0; i < 3; i++) poly(g, [[.04 + i * .31, .96], [.12 + i * .31 + f, .12 - i % 2 * .16], [.34 + i * .31, .96]], '#ff8a2f'); disc(g, .5, .62, .34 + f, .27, '#ffc84a'); disc(g, .5, .68, .2, .15, '#fff3cf'); g.globalAlpha = 1;
}

function drawDrake(g, b) { // yavru, anne ve baba aynı çizimin boyları
  const kind = FOES[b.type], open = b.hiss > 0 ? .25 + Math.sin(clock * 30) * .06 : b.blow > 0 || b.roar > 0 ? 1 : 0, s = kind.size, up = b.up > 0 ? airOf(b) : 0, side = b.dx || (b.face ?? -1); b.face = side;
  if (up) { const q = 1 - Math.min(1, up / 9) * .6; disc(g, .5, .7, .34 * s * q, .15 * s * q, 'rgba(10,4,24,.5)'); } else disc(g, .5, .86, .3 * s, .1 * s, 'rgba(10,4,24,.4)');
  if (b.safe > 0 && Math.floor(clock * 12) % 2) g.globalAlpha = .5;
  const puff = b.hiss > 0 ? 1 + (1 - b.hiss / kind.hiss) * .12 : 1;
  g.save(); g.translate(0, -up - (up ? 0 : .12 * s - .1) + Math.sin(clock * 5 + b.hue) * .04); g.translate(.5, .5); g.scale(puff, puff); g.translate(-.5, -.5);
  drakeSprite(g, { t: b.tired > 0 ? clock * .3 : clock + b.hue, dx: side, tone: kind.tone, size: s, open: Math.max(0, open) }); g.restore(); g.globalAlpha = 1;
  if (b.hiss > 0) halo(g, .5 + side * .36 * s, .42 - .16 * s, .4 * s, '255,180,70', .9);
  if (kind.hp > 1 && !kind.boss) for (let i = 0; i < b.hp; i++) disc(g, .5 + (i - (b.hp - 1) / 2) * .2, .4 - .5 * s, .07, .07, '#ff5f80');
  if (b.roar > 0) for (let i = 0; i < 3; i++) { const p = (clock * 1.5 + i / 3) % 1; g.globalAlpha = (1 - p) * .7; g.beginPath(); g.arc(.5, .4, .6 + p * 2.4, 0, 6.2832); g.strokeStyle = '#ffd0a0'; g.lineWidth = .06; g.stroke(); } g.globalAlpha = 1;
  if (b.tired > 0) for (let i = 0; i < 4; i++) { const a = clock * 4 + i * 1.57; star5(g, .5 + side * .3 * s + Math.cos(a) * .4, .3 - .3 * s + Math.sin(a) * .12, .11); }
  if (b.hiss > 0 || b.roar > 0) { g.save(); g.translate(0, .3 - .42 * s); warnMark(g); g.restore(); }
}

/* ---------- Bölüm öncesi film ---------- */
Object.assign(PLATES, { hallForge: hallPlate('forge', 3) });
const EMBER = { warm: '255,140,70', a: .3, cool: '40,14,46', c: .5, rim: '#ffbf80', r: .9 };
function chimney(g, x, y, t, heat, blast) { // yerdeki baca; heat: kızarma, blast: alev
  disc(g, x, y, 1, .3, LINE); disc(g, x, y - .03, .88, .24, '#93686a'); disc(g, x, y - .02, .66, .17, heat > .1 ? '#ff5a2b' : '#22121a'); halo(g, x, y - .2, 1.6, '255,120,50', .25 + heat * .8);
  if (blast > 0) { const h = blast * 5; lit(g, () => { for (let i = 0; i < 30; i++) { const p = (rnd(i) + t * 1.8) % 1, r = .75 * (1 - p * .55); g.globalAlpha = (1 - p) * .42 * Math.min(1, blast * 2); g.drawImage(dotOf(p < .3 ? '255,246,190' : p < .6 ? '255,160,50' : '255,70,30'), x + (rnd(i + 7) - .5) * 1.1 * (1 + p) - r, y - p * h - r, r * 2, r * 2); } }); g.globalAlpha = 1; }
}
const filmFire = (g, x, y, len, t, s, flip = 1) => { g.save(); g.translate(x, y); g.scale(s * flip, s); flameBreath(g, 0, 0, len, t, .3); g.restore(); g.globalAlpha = 1; };
const FORGE_SHOTS = [
  (g, W, t) => { // ocağa girer; anne ve yavrular
    const x = mix(-8.4, -4.4, ease(t, -.6, 2.4));
    hallShot(g, W, t, { z: 1 + ease(t, 0, 3) * .07, fx: 0, fy: 6, x: mix(-.8, .5, ease(t, 0, 3)) }, 'hallForge', () => { chimney(g, -1.6, 7.2, t, .2, 0); drakeCel(g, 'anne', 3.7, 4.1, 5.4, { t, speed: 4, tone: 'rose' }, EMBER); for (const [i, a, y] of [[0, 1, 6.4], [1, 4.3, 7], [2, 7, 6.2]]) drakeCel(g, 'yavru' + i, a, y + Math.sin(t * 3 + i) * .15, 2.1, { t: t + i, speed: 9, tone: 'ember' }, EMBER);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.4, pose: t < 2.35 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, up: .3, worry: ease(t, 1.3, 2.1) * .7, lid: 1.15 } }, EMBER, 7.9); });
    motes(g, W, t, 24, '255,130,50', 2.4);
  },
  (g, W, t) => { // baca kızarır, Emrah geri çekilir, alev fışkırır
    const u = t - 2.6, heat = ease(t, 2.9, 3.7), blast = ease(t, 4.05, 4.25) * (1 - ease(t, 4.9, 5.2)), x = mix(-.2, -3.4, ease(t, 3.55, 4));
    hallShot(g, W, t, { z: 1.08, fx: 0, fy: 6, x: u > 1.45 && u < 2.3 ? Math.sin(t * 60) * .04 : 0 }, 'hallForge', () => { chimney(g, 1.5, 7.7, t, heat, blast); if (heat > .2 && blast < .1 && t < 4.2) alertMark(g, 1.5, 5.9, 1.5);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.3, pose: t > 3.5 && t < 4 ? stride(-t * 12, 26, 14, -.15) : track(t, [[2.6, EM.stand], [4, EM.stand], [4.2, EM.fall], [5, EM.stand]], settle), face: { ...CALM, look: 1, worry: heat, open: blast * .8, lid: 1 + heat * .3 } }, EMBER, 7.9); });
    motes(g, W, t, 24, '255,130,50', 2.4);
  },
  (g, W, t) => { // yavru nefes alır, üfler; Emrah üstünden sıçrar
    const inh = ease(t, 5.6, 6.6), fire = ease(t, 6.7, 6.9) * (1 - ease(t, 7.6, 7.9)), up = Math.sin(Math.max(0, Math.min(1, (t - 6.6) / 1.1)) * 3.14);
    hallShot(g, W, t, { z: 1.05, fx: 0, fy: 6, x: 0 }, 'hallForge', () => { drakeCel(g, 'yavru', 4.4, 6.3, 4.2 * (1 + inh * .1 * (1 - fire)), { t, speed: 7, tone: 'ember', open: fire > .1 ? 1 : inh * .4 }, EMBER); if (inh > .2 && fire < .1 && t < 6.9) alertMark(g, 2.6, 3.7, 1.5); if (fire > .05) filmFire(g, 2.5, 6.1, 620 * fire, t, .0125);
      actorCel(g, 'emrah', -3, 7.9 - up * 3, 3.6, emrahCel, { t, flow: -.3 - up * .5, pose: track(t, [[5.4, EM.stand], [6.3, EM.crouch], [6.55, EM.crouch], [6.75, EM.leap], [7.4, EM.leap], [7.75, EM.stand]], settle), face: { ...CALM, look: 1, worry: .7, open: up * .6, lid: 1.2 } }, EMBER, 7.9); });
    motes(g, W, t, 24, '255,130,50', 2.4);
  },
  (g, W, t) => { // anne kükrer, bütün bacalar taşar
    const roar = t > 8.5 && t < 10, blast = ease(t, 10, 10.2) * (1 - ease(t, 11.4, 11.9)), heat = ease(t, 8.7, 9.8) * (1 - ease(t, 11.6, 12.4));
    hallShot(g, W, t, { z: 1.03, fx: 0, fy: 6, x: roar || blast > .3 ? Math.sin(t * 60) * .05 : 0 }, 'hallForge', () => { for (const x of [-6.8, 3.2, 7]) chimney(g, x, 7.15, t + x, heat, blast); drakeCel(g, 'anne', 2.6, 3.6, 6, { t, speed: roar ? 9 : 4, tone: 'rose', open: roar ? 1 : 0 }, EMBER);
      if (roar) lit(g, () => { for (let i = 0; i < 3; i++) { const p = ((t - 8.5) * .9 + i / 3) % 1; g.globalAlpha = (1 - p) * .6; g.beginPath(); g.arc(1, 2.6, .6 + p * 5, 0, 6.29); g.strokeStyle = '#ffd0a0'; g.lineWidth = .1; g.stroke(); } g.globalAlpha = 1; });
      actorCel(g, 'emrah', mix(-1, -2.6, ease(t, 9.1, 9.8)), 7.9, 3.6, emrahCel, { t, flow: -.4, pose: t > 9.1 && t < 9.8 ? stride(-t * 12, 24, 14, -.1) : track(t, [[8.2, EM.stand], [9.9, EM.stand], [10.3, EM.crouch], [11.6, EM.crouch], [12.2, EM.stand]], settle), face: { ...CALM, look: 1, up: .3, worry: 1 - ease(t, 11.8, 12.4), fierce: ease(t, 11.8, 12.4) * .5, lid: 1.2, open: blast * .5 } }, EMBER, 7.9); });
    motes(g, W, t, 24, '255,130,50', 2.4);
  },
];
const cineForge = film('ocak', 13, [2.6, 5.4, 8.2], [.2, .14, .18], FORGE_SHOTS, ['hallForge']);
STAGE_FILMS.stage9 = { dur: Infinity, end: 13, draw: cineForge, at: [0, 2.6, 5.4, 8.2], song: () => songTale(39, [[4.05, 1300, .9, 'breath', .6], [4.05, 0, .4, 'drum', .7], [5.6, 500, 1, 'breath', .2], [6.7, 1100, 1, 'breath', .6], [8.5, 300, 1.4, 'roar', .6], [8.5, 0, .6, 'drum', .8], [10, 1200, 1.6, 'breath', .7], [10, 0, .6, 'drum', 1]]) };

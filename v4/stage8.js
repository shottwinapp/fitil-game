'use strict';
/* 8. bölüm, Rodos şövalyeleri: kalkanı önden gelen patlamayı durduran, mızrağıyla hücum edip duvara çarpınca sersemleyen şövalyeler ve film */
function knightBox(g, s) { // kırılabilenler: vazo, sandık, silah askısı
  if (s === 0) return bridgeBox(g, 1);
  disc(g, .5, .9, .36, .08, 'rgba(14,14,44,.45)');
  if (s === 1) { fp(g, 'M.38,.12 L.62,.12 L.59,.26 C.9,.38 .84,.76 .62,.9 L.38,.9 C.16,.76 .1,.38 .41,.26Z', '#3f62b0', '#1c2348', .045); fp(g, 'M.3,.44 C.24,.56 .28,.7 .36,.78', null, '#a8c4f4', .06); box(g, .17, .5, .66, .1, .02, '#fff4dc'); for (let i = 0; i < 5; i++) poly(g, [[.2 + i * .13, .52], [.265 + i * .13, .58], [.32 + i * .13, .52]], '#d8424e'); box(g, .34, .08, .32, .08, .03, '#ffd86a'); return; }
  box(g, .1, .3, .8, .1, .03, '#3a2114'); box(g, .12, .78, .76, .1, .03, '#3a2114'); for (const x of [.14, .78]) box(g, x, .22, .09, .7, .03, '#7a4c2c'); for (const [x, c] of [[.34, '#d8424e'], [.5, '#ffd86a'], [.66, '#d8424e']]) { line(g, [[x, .86], [x, .1]], '#1c2348', .085); line(g, [[x, .85], [x, .16]], '#dfe6f4', .05); line(g, [[x - .08, .64], [x + .08, .64]], c, .05); poly(g, [[x - .045, .16], [x, .02], [x + .045, .16]], '#fff'); }
}
let kneels = []; // yenilen şövalye diz çöker
LANDS.knights = { ground: g => hallGround(g, 'knights'), back: (g, w, h, t) => hallBack(g, w, h, t, 'knights'), bush: knightBox, step: knightStep, over: knightOver, reset: () => { kneels = []; }, glow: '255,240,210,.34', dust: '#3f62b0' };
function knightStep(dt) {
  for (const b of foes) { b.dizzy = Math.max(0, (b.dizzy || 0) - dt); b.clang = Math.max(0, (b.clang || 0) - dt); if (!b.dx && !b.dy) b.dy = 1; }
  kneels = kneels.filter(k => (k.t -= dt) > 0);
}
function clang() { tone(1500, 900, .22, 'square', .06); tone(2300, 1700, .3, 'triangle', .09); }
function shielded(b, flame) { // kalkan yalnızca yüzünün dönük olduğu yönden gelen ateşi keser
  if (b.dizzy > 0 || flame.dx === undefined || flame.dx !== -b.dx || flame.dy !== -b.dy) return false;
  if (!(b.clang > 0)) { clang(); burst(b.x + b.dx * .5, b.y + b.dy * .5, '#fff4c0', 8); }
  b.clang = .5; return true;
}
const knightHits = (b, x, y) => !(b.dizzy > 0) && Math.hypot(b.x - x, b.y - y) < FOES[b.type].reach;
function stepKnight(b, kind, dt, free) {
  if (b.dizzy > 0) return true;
  if (b.hiss > 0) { if ((b.hiss -= dt) > 0) return true; b.angry = true; b.dash = 14; growl(.1, .3, 1.4); }
  if (b.angry) {
    if (b.dash > 0 && free(b.fx + b.dx, b.fy + b.dy)) { b.dash--; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy; return true; }
    b.angry = false; b.rest = kind.rest; b.dizzy = kind.stun; tone(180, 50, .3, 'sawtooth', .16); burst(b.x + b.dx * .5, b.y + b.dy * .5, '#dfe6f4', 10); buzz(40); // engele çarptı
    return true;
  }
  if (b.rest > 0 || player.safe > 0) return false;
  const aim = sight(b);
  if (!aim || Math.hypot(player.x - b.x, player.y - b.y) > kind.sees || !free(b.fx + aim[0], b.fy + aim[1])) return false;
  [b.dx, b.dy] = aim; b.hiss = kind.hiss; tone(700, 1400, .25, 'triangle', .1); tone(1400, 1100, .2, 'triangle', .07, .2);
  return true;
}
function knightFall(b) { kneels.push({ x: b.x, y: b.y, t: 1.8, master: b.type === 'master', dx: b.dx }); }

function knightArt(g, { t = 0, step = 0, dx = 0, dy = 1, master = false, aim = false, dizzy = false, clang = 0, kneel = false }) { // kalkan baktığı yöndedir
  const edge = '#1c2348', M = master ? ['#fff0c0', '#e8b84c', '#a8742c'] : ['#f4f7fd', '#aab6d0', '#6f7ca4'], coat = master ? '#f4f0e6' : '#c23a48', cross = master ? '#c23a48' : '#ffffff', back = dy < 0, o = dx * .06, W = .5, low = kneel ? .14 : 0;
  disc(g, .5, .95, .33, .06, 'rgba(14,14,44,.45)');
  const lance = () => { // hizalanınca ileri uzanır
    const a = aim ? [dx, dy] : [0, -1], x = W - (dx || (dy < 0 ? -1 : 1)) * (aim && dx ? .05 : .32), y = .62 + low, L = aim ? .95 : .72, P = [[x - a[0] * .3, y - a[1] * .25], [x + a[0] * L, y + a[1] * L]];
    if (kneel) return; line(g, P, edge, .1); line(g, P, '#e8d4b0', .06); for (let i = 1; i < 5; i++) { const p = i / 5; disc(g, mix(P[0][0], P[1][0], p), mix(P[0][1], P[1][1], p), .032, .032, '#d8424e'); } const [ex, ey] = P[1]; poly(g, [[ex - a[1] * .08, ey + a[0] * .08], [ex + a[0] * .2, ey + a[1] * .2], [ex + a[1] * .08, ey - a[0] * .08]], '#fff');
  };
  const shield = () => { if (dizzy || kneel) return; const x = W + dx * .4, y = .62 + (back ? -.12 : dx ? 0 : .06), k = dx ? .6 : 1; if (clang > 0) disc(g, x, y, .46, .42, `rgba(255,250,200,${Math.min(.8, clang * 1.6)})`); g.save(); g.translate(x, y); g.scale(k, 1); fp(g, 'M-.24,-.2 Q0,-.27 .24,-.2 L.23,.06 Q.18,.24 0,.32 Q-.18,.24 -.23,.06Z', M[1], edge, .045); fp(g, 'M-.17,-.14 Q0,-.2 .17,-.14 L.165,.05 Q.12,.17 0,.24 Q-.12,.17 -.165,.05Z', '#c23a48'); box(g, -.03, -.17, .06, .38, .01, '#fff'); box(g, -.14, -.05, .28, .06, .01, '#fff'); g.restore(); };
  if (back) { shield(); lance(); }
  for (const s of [-1, 1]) { const y = .77 - Math.max(0, s * step) * .06; box(g, W + s * .13 - .085, y, .17, .18, .05, edge); box(g, W + s * .13 - .06, y + .01, .12, .145, .035, M[1]); }
  if (kneel) disc(g, W + .16, .9, .12, .07, M[1]);
  g.save(); g.translate(0, low); fp(g, 'M.25,.5 Q.5,.4 .75,.5 L.76,.82 Q.5,.9 .24,.82Z', coat, edge, .04); if (!back) { box(g, .465, .48, .07, .34, .01, cross); box(g, .37, .58, .26, .07, .01, cross); } box(g, .25, .73, .5, .05, .02, '#4a2f24');
  for (const s of [-1, 1]) { disc(g, W + s * .27, .53, .11, .095, edge); disc(g, W + s * .27, .525, .08, .068, M[1]); disc(g, W + s * .27 - .02, .505, .035, .025, M[0]); }
  // Tolga ve sorguç
  g.translate(0, kneel ? .07 : 0); fp(g, `M${.5 - o},.1 C${.46 - dx * .1},-.22 ${.62 - dx * .16},-.26 ${.76 - dx * .24},.03 C${.68 - dx * .12},-.05 .6,0 .5,.1Z`, master ? '#4a78c8' : '#d8424e', edge, .03);
  fp(g, 'M.27,.42 L.26,.24 C.28,.03 .72,.03 .74,.24 L.73,.42 Q.5,.56 .27,.42Z', M[1], edge, .04); fp(g, 'M.32,.34 C.31,.18 .38,.1 .48,.09', null, M[0], .05);
  if (!back) { box(g, .31 + o, .27, .38, .075, .02, '#12142a'); if (dizzy) for (const s of [-1, 1]) disc(g, W + s * .08 + o, .305, .025, .022, '#8a96b8'); else for (const s of [-1, 1]) disc(g, W + s * .08 + o, .305, .028, .022, aim ? '#ff6a4c' : '#ffe9a0'); line(g, [[.5 + o, .36], [.5 + o, .48]], M[2], .03); for (const k of [-.09, .09]) for (const y of [.39, .43]) disc(g, .5 + k + o, y, .013, .013, '#12142a'); }
  if (master) { poly(g, [[.33, .12], [.31, -.02], [.4, .05], [.5, -.06], [.6, .05], [.69, -.02], [.67, .12]], edge); poly(g, [[.355, .1], [.345, .03], [.41, .08], [.5, -.01], [.59, .08], [.655, .03], [.645, .1]], '#ffd86a'); }
  g.restore();
  if (!back) { lance(); shield(); }
  if (dizzy) for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; star5(g, .5 + Math.cos(a) * .36, -.02 + Math.sin(a) * .1, .08); }
}
function star5(g, x, y, r) { poly(g, Array.from({ length: 10 }, (_, i) => { const a = i * .628 - 1.571, q = i % 2 ? r * .45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), '#ffe26a'); }
function drawKnight(g, b) {
  const master = b.type === 'master', s = master ? 1.25 : 1.08;
  if (b.safe > 0 && Math.floor(clock * 12) % 2) g.globalAlpha = .45;
  g.save(); g.translate(.5 + (b.hiss > 0 ? Math.sin(clock * 50) * .02 : 0), .96); g.scale(s, s); g.translate(-.5, -.95); knightArt(g, { t: clock, step: b.dizzy > 0 || b.hiss > 0 ? 0 : Math.sin(clock * (b.angry ? 24 : 8)), dx: b.dx, dy: b.dy, master, aim: b.hiss > 0 || b.angry, dizzy: b.dizzy > 0, clang: b.clang }); g.restore(); g.globalAlpha = 1;
  if (master) for (let i = 0; i < b.hp; i++) disc(g, .5 + (i - (b.hp - 1) / 2) * .2, -.52, .07, .07, '#ff5f80');
  if (b.hiss > 0) { g.save(); g.translate(0, -.12); warnMark(g); g.restore(); }
}
function knightOver(g) { for (const k of kneels) { g.save(); g.globalAlpha = Math.min(1, k.t * 1.4); g.translate(k.x, k.y); knightArt(g, { t: clock, kneel: true, master: k.master }); g.restore(); } g.globalAlpha = 1; }

/* ---------- Bölüm öncesi film ---------- */
Object.assign(PLATES, { hallKnights: hallPlate('knights', 7) });
const KNIGHT_SHOTS = [
  (g, W, t) => { // salona girer, şövalyeler dizilmiş
    const x = mix(-8.4, -4.4, ease(t, -.6, 2.4));
    hallShot(g, W, t, { z: 1 + ease(t, 0, 3) * .07, fx: 0, fy: 6, x: mix(-.8, .5, ease(t, 0, 3)) }, 'hallKnights', () => { for (const [i, a] of [[0, -.4], [1, 1.6], [2, 5.8], [3, 7.8]]) artCel(g, 'sovalye' + i, a, 7.4, 2.9, knightArt, { t: t + i }, SUN); artCel(g, 'usta', 3.7, 7.9, 3.8, knightArt, { t, master: true }, SUN);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.4, pose: t < 2.35 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, worry: ease(t, 1.3, 2.1) * .7, lid: 1.15 } }, SUN, 7.9); });
  },
  (g, W, t) => { // önden patlama kalkana çarpar, arkadan patlama işler
    const a = t - 3.7, b = t - 5.9, jolt = a > 0 && a < .35 || b > 0 && b < .35 ? Math.sin(t * 70) * .06 : 0;
    hallShot(g, W, t, { z: 1.1, fx: 1, fy: 6, x: .4 + jolt }, 'hallKnights', () => { artCel(g, 'sovalye', 2, 7.9, 3.9, knightArt, { t, dx: -1, dy: 0, clang: a > 0 && a < .7 ? .5 : 0, kneel: b > .15 }, SUN);
      if (a < 0) filmBomb(g, -.9, 7.5, .32, -a / 1.2); filmBoom(g, -.8, 6.9, a / .7, 1.5, ['#fff3cf', '#ffb84d']); if (a > .05 && a < .8) for (let i = 0; i < 5; i++) star5(g, .5 - rnd(i) * a * 2, 5.4 + (rnd(i + 5) - .7) * a * 4, .16);
      if (a > .8 && b < 0) filmBomb(g, 4.2, 7.5, .32, -b / 1.4); filmBoom(g, 3.9, 6.9, b / .8, 1.7, ['#fff3cf', '#c23a48', '#aab6d0']);
      actorCel(g, 'emrah', -4, 7.9, 3.6, emrahCel, { t, flow: -.3, pose: track(t, [[2.6, EM.stand], [6, EM.stand], [6.4, EM.cheer]], settle), face: { ...CALM, look: 1, worry: a > 0 && b < 0 ? .8 : 0, open: a > 0 && a < 1 ? .5 : 0, smile: b > .2 ? 1 : 0 } }, SUN, 7.9); });
  },
  (g, W, t) => { // mızrağını indirir, hücum eder, duvara çarpar
    const p = Math.max(0, (t - 8.1) / .75), hit = p >= 1, up = Math.sin(Math.max(0, Math.min(1, (t - 8.05) / .8)) * 3.14), jolt = hit && t < 9.15 ? Math.sin(t * 70) * .08 : 0, x = mix(5.4, -5.2, Math.min(1, p) ** 1.3);
    hallShot(g, W, t, { z: 1.02, fx: 0, fy: 6, x: jolt }, 'hallKnights', () => { const c = HALLS.knights.pillar; box(g, -8.6, -1, 2, 9, .1, LINE); for (let k = 0; k < 4; k++) box(g, -8.52 + k * .465, -1, .44, 8.9, .08, [c[3], c[2], c[2], c[1]][k]);
      artCel(g, 'sovalye', x, 7.9, 3.7, knightArt, { t, dx: -1, dy: 0, step: p > 0 && !hit ? Math.sin(t * 26) : 0, aim: !hit, dizzy: hit }, SUN); if (t > 7.1 && p <= 0) alertMark(g, 5.4, 3.6, 1.5);
      actorCel(g, 'emrah', .8, 7.9 - up * 2.5, 3.6, emrahCel, { t, flow: -.3 - up * .5, pose: track(t, [[6.6, EM.stand], [7.7, EM.crouch], [8.05, EM.crouch], [8.2, EM.leap], [8.65, EM.leap], [9, EM.stand], [9.6, EM.open]], settle), face: { ...CALM, look: p < .5 ? 1 : -1, worry: hit ? 0 : .8, smile: hit ? 1 : 0, open: up * .6 } }, SUN, 7.9); });
  },
];
const cineKnights = film('sovalyeler', 11, [2.6, 6.8], [.2, .16], KNIGHT_SHOTS, ['hallKnights']);
STAGE_FILMS.stage8 = { dur: Infinity, end: 11, draw: cineKnights, at: [0, 2.6, 6.8], song: () => songTale(43, [[.2, 67, .3, 'lead', .06], [.5, 67, .15, 'lead', .06], [.7, 72, .7, 'lead', .07], [3.7, 0, .5, 'drum', .8], [3.75, 98, .5, 'pluck', .2], [5.9, 0, .5, 'drum', .9], [7.1, 79, .3, 'lead', .06], [8.1, 1200, .6, 'breath', .5], [8.86, 0, .6, 'drum', 1]]) };

'use strict';
/* 6. bölüm, Kurtlar sofrası: mehtaplı saray bahçesi, reisin ulumasıyla durup sonra kovalayan sürü, kurtları oyalayan et tabakları ve bölüm öncesi film */

/* ---------- Mehtaplı bahçe; 1 birim bir kare ---------- */
function yardGround(g) {
  g.fillStyle = '#4b6f86'; g.fillRect(0, 0, COLS, ROWS);
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) { const s = x * 11 + y * 5; box(g, x + .02, y + .02, .96, .96, .14, (x + y) % 2 ? '#6d8ea0' : '#628396'); if (rnd(s) > .5) box(g, x + .12, y + .1, .3 + rnd(s) * .3, .1, .05, 'rgba(210,232,240,.16)'); if (rnd(s + 3) > .6) for (let i = 0; i < 5; i++) disc(g, x + .08 + rnd(s + i) * .84, y + (i % 2 ? .97 : .03), .07, .04, '#4f8a6c'); }
  for (let i = 0; i < 40; i++) { const x = rnd(i) * COLS, y = rnd(i + 50) * ROWS, r = .8 + rnd(i + 90) * 1.4, c = ['190,220,255', '30,36,90', '150,200,190', '90,70,140'][i % 4]; disc(g, x, y, r, r * .7, rg(g, x, y, r, `rgba(${c},.24)`, `rgba(${c},0)`)); }
  for (let i = 0; i < 70; i++) { g.save(); g.translate(1.1 + rnd(i + 21) * (COLS - 2.2), 1.1 + rnd(i + 321) * (ROWS - 2.2)); g.rotate(rnd(i) * 6); g.beginPath(); g.ellipse(0, 0, .06, .035, 0, 0, 6.29); g.fillStyle = ['#e4587a', '#f5a8bc', '#c23a5e'][i % 3]; g.fill(); g.restore(); } // gül yaprakları
  for (const k of level.meat || []) { const [x, y] = k.split(',').map(Number); disc(g, x + .5, y + .58, .47, .37, 'rgba(20,20,50,.35)'); }
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (isWall(x, y)) topiary(g, x, y, x * 13 + y * 7);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!x || !y || x === COLS - 1 || y === ROWS - 1) hedgeAt(g, x, y, x * 5 + y * 9);
}
function hedgeAt(g, x, y, s, dark) { // budanmış çit
  box(g, x - .02, y - .02, 1.04, 1.04, .08, dark ? '#0f1c33' : '#1c3a48'); box(g, x + .03, y + .02, .94, .8, .1, dark ? '#152a40' : '#2a5a5c');
  for (let i = 0; i < 12; i++) disc(g, x + .12 + rnd(s + i) * .76, y + .1 + rnd(s + i + 20) * .62, .1, .07, dark ? ['#1a3348', '#203e50'][i % 2] : ['#35706a', '#44867a', '#5aa08c'][i % 3]);
  if (!dark && s % 4 === 0) for (const [a, b] of [[.3, .35], [.68, .55]]) { disc(g, x + a, y + b, .1, .095, '#7a1a3a'); disc(g, x + a, y + b, .075, .07, '#e4587a'); disc(g, x + a - .015, y + b - .015, .035, .03, '#ffc0cc'); }
}
function topiary(g, x, y, s) { // kırılmayan: saksıda yuvarlak ağaç
  disc(g, x + .54, y + .88, .42, .12, 'rgba(14,16,44,.5)'); poly(g, [[x + .18, y + .58], [x + .82, y + .58], [x + .72, y + .94], [x + .28, y + .94]], '#3a2a50'); poly(g, [[x + .23, y + .62], [x + .77, y + .62], [x + .68, y + .9], [x + .32, y + .9]], '#a5708a'); box(g, x + .14, y + .54, .72, .13, .04, '#3a2a50'); box(g, x + .18, y + .565, .64, .08, .03, '#cf9aa8');
  disc(g, x + .5, y + .33, .43, .37, '#142c3c'); disc(g, x + .5, y + .32, .385, .325, '#2a5a5c'); disc(g, x + .42, y + .24, .27, .2, '#3f8274');
  for (let i = 0; i < 12; i++) disc(g, x + .24 + rnd(s + i) * .48, y + .1 + rnd(s + i + 9) * .38, .05, .035, i % 3 ? '#5aa08c' : '#a8dcc0');
}
function yardBack(g, w, h, t) { g.fillStyle = '#0c1428'; g.fillRect(0, 0, w, h); g.scale(t, t); for (let y = 0; y < h / t + 1; y++) for (let x = 0; x < w / t + 1; x++) hedgeAt(g, x, y, x * 3 + y * 7, true); g.fillStyle = 'rgba(10,12,34,.4)'; g.fillRect(0, 0, w / t + 1, h / t + 1); }
function yardBox(g, s) { // kırılabilenler: gül çalısı, ekmek sepeti, fıçı
  if (s === 0) return bushArt(g, 3, '#142c3c #235048 #357062 #4f9478 #8accA0'.split(' '), ['#e4587a', '#e4587a', '#f5a8bc']);
  if (s === 1) return bridgeBox(g, 0);
  disc(g, .5, .88, .42, .1, 'rgba(14,16,44,.5)'); g.strokeStyle = '#4a2a16'; g.lineWidth = .1; g.beginPath(); g.arc(.5, .5, .34, 3.3, 6.1); g.stroke(); g.strokeStyle = '#c98444'; g.lineWidth = .05; g.stroke();
  for (const [x, a] of [[.32, -.5], [.5, -.1], [.68, .4]]) { g.save(); g.translate(x, .42); g.rotate(a); box(g, -.09, -.24, .18, .44, .09, '#5a3018'); box(g, -.065, -.215, .13, .39, .065, '#e0a050'); for (const k of [-.12, 0, .12]) line(g, [[-.04, k], [.04, k - .04]], '#a86a2c', .025); g.restore(); }
  poly(g, [[.08, .5], [.92, .5], [.8, .92], [.2, .92]], '#4a2a16'); poly(g, [[.13, .54], [.87, .54], [.77, .88], [.23, .88]], '#b9783c'); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) box(g, .2 + i * .1 + (r % 2) * .04, .57 + r * .1, .075, .07, .02, (i + r) % 2 ? '#d99a58' : '#8f5628');
}

/* ---------- Sofra ---------- */
const FEAST_BACK = 11; // boşalan tabağın dolma süresi
let bare = new Map(); // boş tabak -> dolmasına kalan süre
function meatPlate(g, full) {
  disc(g, .5, .62, .42, .3, '#3a2a50'); disc(g, .5, .6, .38, .265, '#e6e2f0'); disc(g, .5, .6, .28, .185, '#b9b2cc');
  if (!full) { line(g, [[.36, .64], [.62, .56]], '#fff8e6', .07); for (const [x, y] of [[.34, .61], [.35, .67], [.63, .53], [.65, .59]]) disc(g, x, y, .045, .04, '#fff8e6'); return; }
  line(g, [[.62, .5], [.84, .34]], '#4a2030', .15); line(g, [[.62, .5], [.84, .34]], '#fff8e6', .09); disc(g, .86, .29, .06, .055, '#fff8e6'); disc(g, .89, .36, .055, .05, '#fff8e6');
  disc(g, .45, .53, .29, .215, '#4a2030'); disc(g, .45, .525, .255, .18, '#b5502e'); disc(g, .41, .48, .17, .1, '#e08a4a'); disc(g, .36, .45, .07, .035, '#ffc88a');
}
function yardLive(g) {
  for (const k of level.meat) { const [x, y] = k.split(',').map(Number), full = !bare.has(k); g.save(); g.translate(x, y); meatPlate(g, full); if (full) for (let i = 0; i < 2; i++) { const p = (clock * .5 + i * .5) % 1; g.globalAlpha = Math.sin(p * 3.14) * .5; line(g, [[.36 + i * .18, .3 - p * .2], [.4 + i * .18, .22 - p * .2], [.36 + i * .18, .14 - p * .2]], '#fff', .03); } g.restore(); }
  g.globalAlpha = 1;
}
LANDS.yard = { ground: yardGround, back: yardBack, bush: yardBox, live: yardLive, step: yardStep, reset: () => bare.clear(), glow: '255,236,190,.4', dust: '#e4587a' };

/* ---------- Kurtlar: howl durup uluduğu süre, hunt kovaladığı süre, eat yediği süre ---------- */
const HOWL = 2.8;
function howlSound(vol, dur = 1.8) { tone(260, 560, dur * .3, 'triangle', vol); tone(560, 520, dur * .4, 'triangle', vol, dur * .28); tone(520, 230, dur * .4, 'triangle', vol * .7, dur * .62); }
function yardStep(dt) {
  for (const [k, t] of bare) t - dt > 0 ? bare.set(k, t - dt) : bare.delete(k);
  for (const b of foes) { if (b.howl > 0 && (b.howl -= dt) <= 0) b.hunt = FOES[b.type].chase; else if (b.hunt > 0) b.hunt = Math.max(0, b.hunt - dt); b.eat = Math.max(0, (b.eat || 0) - dt); b.calm = Math.max(0, (b.calm ?? 6) - dt); }
}
function stepWolf(b, kind, dt, free) { // true: bu adımı kurt kendisi yönetti
  if (b.howl > 0 || b.eat > 0) return true;
  if (b.hiss > 0) { if ((b.hiss -= dt) > 0) return true; b.hunt = 2.6; }
  const far = Math.hypot(player.x - b.x, player.y - b.y), seen = player.safe <= 0;
  if (kind.alpha && seen && b.calm <= 0 && far < kind.sees) {
    b.calm = kind.calm; howlSound(.2);
    for (const o of foes) if (!(o.eat > 0)) { o.howl = HOWL; o.hunt = o.hiss = 0; }
    return true;
  }
  if (!(b.hunt > 0)) { // tek başınayken yalnızca burnunun dibindekini kovalar
    if (!kind.alpha && seen && b.rest <= 0 && far < 4 && sight(b)) { b.hiss = kind.hiss; b.rest = 5; growl(.09, .35, 1.8); return true; }
    return false;
  }
  if (!seen) { b.hunt = 0; return false; }
  const here = key(b.fx, b.fy);
  if (level.meat.includes(here) && !bare.has(here)) { b.eat = kind.meal; b.hunt = 0; bare.set(here, FEAST_BACK + kind.meal); hissSound(.05, .3, 0); return true; }
  const plate = level.meat.filter(k => !bare.has(k)).map(k => k.split(',').map(Number)).map(([x, y]) => [Math.abs(x - b.fx) + Math.abs(y - b.fy), x, y]).filter(p => p[0] < 4).sort((p, q) => p[0] - q[0])[0];
  const way = plate && wayTo(b, free, plate[1], plate[2]) || (Math.round(player.x) !== b.fx || Math.round(player.y) !== b.fy) && wayTo(b, free);
  if (!way || !free(b.fx + way[0], b.fy + way[1])) return false;
  [b.dx, b.dy] = way; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy;
  return true;
}

function wolfArt(g, { t = 0, step = 0, alpha = false, mad = false, howl = false, eat = false }) { // 1x1 kutuda, önden
  const edge = '#1c2036', fur = alpha ? '#5a6484' : '#8f9cb8', hi = alpha ? '#8290b4' : '#c2cde0', pale = '#eef3fa', w = step * .05, W = .5;
  disc(g, .5, .95, .34, .06, 'rgba(12,14,40,.5)');
  { const a = Math.sin(t * (mad ? 12 : 4)) * .05; fp(g, `M.66,.86 C.86,.9 ${1.02 + a},.72 ${.94 + a},.46 C.84,.5 .74,.6 .66,.7Z`, fur, edge, .035); poly(g, [[.94 + a, .46], [.96 + a, .6], [.86 + a, .56]], pale); }
  for (const s of [-1, 1]) { disc(g, W + s * .19, .87 + s * w, .115, .09, edge); disc(g, W + s * .19, .86 + s * w, .085, .065, fur); }
  fp(g, 'M.26,.86 C.24,.6 .36,.5 .5,.5 C.64,.5 .76,.6 .74,.86 Q.5,.96 .26,.86Z', fur, edge, .035); fp(g, 'M.38,.56 L.62,.56 L.6,.74 L.55,.7 L.5,.84 L.45,.7 L.4,.74Z', pale);
  for (const s of [-1, 1]) { line(g, [[W + s * .12, .72], [W + s * .13, .9 - s * w]], edge, .13); line(g, [[W + s * .12, .72], [W + s * .13, .9 - s * w]], hi, .08); disc(g, W + s * .13, .915 - s * w, .075, .045, edge); disc(g, W + s * .13, .91 - s * w, .055, .03, pale); }
  g.save(); g.translate(W, .42 + (eat ? .16 : 0)); if (howl) { g.translate(0, -.05); g.rotate(Math.sin(t * 5) * .06); }
  for (const s of [-1, 1]) { fp(g, `M${s * .06},-.14 L${s * .25},${howl ? -.3 : -.42} L${s * .29},-.04Z`, fur, edge, .035); poly(g, [[s * .13, -.16], [s * .23, howl ? -.24 : -.33], [s * .25, -.08]], '#d98a9a'); }
  fp(g, 'M0,-.23 C.16,-.23 .26,-.13 .27,0 L.36,.1 L.25,.11 L.27,.19 L.15,.17 L0,.27 L-.15,.17 L-.27,.19 L-.25,.11 L-.36,.1 L-.27,0 C-.26,-.13 -.16,-.23 0,-.23Z', fur, edge, .035); fp(g, 'M0,-.2 L.07,-.06 L0,.02 L-.07,-.06Z', hi);
  for (const s of [-1, 1]) fp(g, `M0,-.02 C${s * .1},-.04 ${s * .22},0 ${s * .24},.08 C${s * .16},.14 ${s * .08},.2 0,.24Z`, pale);
  if (howl) { disc(g, 0, .03, .1, .12, edge); disc(g, 0, .04, .072, .09, '#5a1220'); disc(g, 0, .09, .045, .035, '#e0566a'); disc(g, 0, -.1, .06, .04, '#12142a'); for (const s of [-1, 1]) fp(g, `M${s * .1},-.08 Q${s * .16},-.03 ${s * .21},-.08`, null, edge, .03); }
  else {
    disc(g, 0, .06, .06, .042, '#12142a'); disc(g, -.018, .05, .016, .011, '#fff'); if (mad) { fp(g, 'M-.11,.12 Q0,.18 .11,.12 L.07,.22 L-.07,.22Z', '#5a1220', edge, .02); for (const s of [-1, 1]) poly(g, [[s * .09, .13], [s * .04, .145], [s * .06, .2]], '#fff'); } else line(g, [[-.06, .15], [0, .125], [.06, .15]], edge, .022);
    for (const s of [-1, 1]) { fp(g, `M${s * .05},-.03 L${s * .2},-.1 Q${s * .19},0 ${s * .1},.01Z`, mad ? '#ff5a3c' : '#ffd34f', edge, .022); disc(g, s * .125, -.04, .018, .027, '#12142a'); }
  }
  if (alpha) line(g, [[.08, -.17], [.17, .05]], '#f0b8b8', .02); g.restore();
}
function drawWolf(g, b) {
  const howl = b.howl > 0, alpha = b.type === 'alpha', s = alpha ? 1.25 : 1, hunt = b.hunt > 0;
  if (b.safe > 0 && Math.floor(clock * 12) % 2) g.globalAlpha = .45;
  g.save(); g.translate(.5, .96); g.scale(s, s); g.translate(-.5, -.95); wolfArt(g, { t: clock, step: howl || b.eat > 0 ? 0 : Math.sin(clock * (hunt ? 18 : 8) + b.hue), alpha, mad: hunt || b.hiss > 0, howl, eat: b.eat > 0 && Math.sin(clock * 9) > 0 }); g.restore(); g.globalAlpha = 1;
  if (howl) for (let i = 0; i < 2; i++) { const p = (clock * 1.2 + i / 2 + b.hue) % 1; g.globalAlpha = (1 - p) * .7; g.beginPath(); g.arc(.5, .1, .15 + p * .5, 3.6, 5.8); g.strokeStyle = '#d6ecff'; g.lineWidth = .05; g.stroke(); } g.globalAlpha = 1;
  if (alpha) for (let i = 0; i < b.hp; i++) disc(g, .5 + (i - (b.hp - 1) / 2) * .2, -.5, .07, .07, '#ff5f80');
  if (b.hiss > 0) warnMark(g);
}

/* ---------- Bölüm öncesi film ---------- */
const MOONLIGHT = { warm: '190,220,255', a: .24, cool: '18,18,62', c: .5, rim: '#dff0ff', r: .85 };
Object.assign(PLATES, {
  nightSky: [wide(-1, 11), .5, (q, w) => {
    skyWash(q, w, ['#141a4a', '#2c2f72', '#5a4a92', '#9a6a9e', '#c99aa8'], ['120,150,240', '90,60,150', '180,120,180', '60,80,170']);
    for (let i = 0; i < 90; i++) disc(q, (rnd(i) - .5) * w, -.5 + rnd(i + 40) * 5, .02 + rnd(i + 9) * .03, .02 + rnd(i + 9) * .03, '#fff8e0');
    disc(q, 3.6, 2.5, 3.6, 3.6, rg(q, 3.6, 2.5, 3.6, 'rgba(225,236,255,.75)', 'rgba(170,190,255,.25)', 'rgba(150,170,255,0)')); disc(q, 3.6, 2.5, 1.45, 1.45, '#f6f4e4'); for (const [x, y, r] of [[3.1, 2.2, .3], [4, 2.9, .38], [3.9, 1.8, .18], [3.3, 3.1, .16]]) disc(q, x, y, r, r * .9, 'rgba(180,180,200,.45)');
  }],
  nightYard: [wide(1, 10), 1, (q, w) => {
    for (let i = 0; i < 26; i++) { const x = (i / 25 - .5) * w; cypress(q, x + rnd(i) * .5, 6.5, 2.2 + rnd(i) * 1.6, i * 7); }
    for (let i = 0; i < 40; i++) { const x = (i / 39 - .5) * w; box(q, x - .5, 5.6, 1.1, 1.2, .1, '#1c3a48'); for (let k = 0; k < 9; k++) disc(q, x - .45 + rnd(i * 9 + k) * .9, 5.65 + rnd(i * 9 + k + 4) * .9, .13, .09, ['#2a5a5c', '#3f7a74', '#5a9a8c'][k % 3]); if (i % 3 === 0) { disc(q, x, 6, .13, .12, '#e4587a'); disc(q, x - .03, 5.97, .05, .045, '#ffc0cc'); } }
    fp(q, `M${-w / 2},6.7 L${w / 2},6.6 L${w / 2},11 L${-w / 2},11Z`, lg(q, 0, 6.6, 0, 9, '#9aa8c4', '#6a7ca4', '#3a4678'), INK, .05); for (let i = 0; i < 80; i++) { const y = 6.9 + rnd(i + 8) * 2; box(q, (rnd(i) - .5) * w, y, .5 + rnd(i) * .6, .1 + (y - 6.8) * .06, .05, i % 2 ? 'rgba(224,236,255,.16)' : 'rgba(24,24,70,.16)'); }
  }],
});
const yardShot = (g, W, t, cam, draw) => { deep(g, cam, .05, () => plate(g, W, 'nightSky')); deep(g, cam, 1, () => { plate(g, W, 'nightYard'); draw(); }); motes(g, W, t, 16, '200,225,255', 1.2); };
function artCel(g, name, x, y, S, art, opts, L, flip = 1) { cel(g, name, [x - S * 1.35, y - S * 1.35, S * 2.7, S * 1.47], q => { q.translate(x, y); q.scale(S * flip, S); q.translate(-.5, -.95); art(q, opts); }, L); }
function feastTable(g, x, y, s) { // uzun taş sofra
  g.save(); g.translate(x, y); g.scale(s, s); for (const k of [-1.5, 1.5]) box(g, k - .2, -.6, .4, .65, .06, LINE), box(g, k - .15, -.6, .3, .6, .05, '#8a86b0'); box(g, -2.1, -.85, 4.2, .34, .08, LINE); box(g, -2.05, -.8, 4.1, .24, .06, '#e8e4f4'); for (let i = 0; i < 9; i++) poly(g, [[-2 + i * .46, -.58], [-1.6 + i * .46, -.58], [-1.8 + i * .46, -.32]], i % 2 ? '#e4587a' : '#f5a8bc'); for (const k of [-1.3, 0, 1.3]) { g.save(); g.translate(k - .5, -1.42); meatPlate(g, true); g.restore(); } g.restore();
}
const FEAST_SHOTS = [
  (g, W, t) => { // bahçeye girer; sofranın çevresinde kurtlar
    const x = mix(-8.4, -3.4, ease(t, -.6, 2.4));
    yardShot(g, W, t, { z: 1 + ease(t, 0, 3) * .07, fx: 0, fy: 6, x: mix(-.8, .5, ease(t, 0, 3)) }, () => { for (const [i, a, y, s] of [[0, 1.3, 7, 2], [1, 6.7, 7, 2], [2, 5, 6.9, 1.9]]) artCel(g, 'kurt' + i, a, y, s, wolfArt, { t: t + i, step: Math.sin(t * 3 + i) * .4 }, MOONLIGHT); artCel(g, 'reis', 3.1, 7, 2.9, wolfArt, { t, alpha: true }, MOONLIGHT); feastTable(g, 3.8, 8.1, 1.05);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.5, pose: t < 2.35 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, worry: ease(t, 1.3, 2.1) * .8, lid: 1.15 } }, MOONLIGHT, 7.9); });
  },
  (g, W, t) => { // reis ulur, sürü olduğu yerde durup ulur; Emrah bombayı bırakır
    const howl = t > 3 && t < 5.6, cam = { z: 1.1 + ease(t, 2.6, 5) * .08, fx: 1, fy: 5, x: .3 };
    yardShot(g, W, t, cam, () => { artCel(g, 'reis', 3.4, 7.2, 4.1, wolfArt, { t, alpha: true, howl }, MOONLIGHT); for (const [i, a, s] of [[0, .4, 2.2], [1, 6.7, 2.2]]) artCel(g, 'kurt' + i, a, 7.9, s, wolfArt, { t: t + i, howl: howl && t > 3.3 }, MOONLIGHT);
      if (howl) lit(g, () => { for (let i = 0; i < 3; i++) { const p = ((t - 3) * .9 + i / 3) % 1; g.globalAlpha = (1 - p) * .6; g.beginPath(); g.arc(3.4, 3.9, .6 + p * 4.4, 3.5, 5.9); g.strokeStyle = '#d6ecff'; g.lineWidth = .1; g.stroke(); } g.globalAlpha = 1; });
      actorCel(g, 'emrah', mix(-2.2, -4.2, ease(t, 4.7, 5.4)), 7.9, 3.6, emrahCel, { t, flow: -.2, pose: track(t, [[2.6, EM.stand], [3.5, EM.stand], [4, EM.crouch], [4.5, EM.crouch], [4.8, EM.stand]], settle), face: { ...CALM, look: 1, smile: .6, fierce: .2 } }, MOONLIGHT, 7.9); if (t > 4.1) filmBomb(g, -1.15, 7.55, .3, 1 - (t - 4.1) / 2.4); });
  },
  (g, W, t) => { // uluma biter, sürü kovalar
    const u = t - 5.6, x = mix(1.5, 4.8, ease(t, 5.4, 8.2)) - 1.5;
    yardShot(g, W, t, { z: 1.03, fx: 0, fy: 6, x: 0 }, () => { for (let i = 0; i < 4; i++) { const a = -9 + u * 1.9 - (i % 2) * 1.5 - i * .5 + 2.2; artCel(g, 'kosan' + i, a, 7.4 + i * .22 - Math.abs(Math.sin(t * 9 + i)) * .28, i ? 2.1 : 2.7, wolfArt, { t: t + i, step: Math.sin(t * 20 + i * 2), alpha: !i, mad: true }, MOONLIGHT); }
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -1, pose: stride(t * 14, 34, 20, .28), face: { ...CALM, look: -.6, worry: 1, open: .5, lid: 1.3 } }, MOONLIGHT, 7.9); });
    drift(g, W, t, 14, -9, ['#e4587a', '#f5a8bc']);
  },
  (g, W, t) => { // sofradaki eti görünce onu unuturlar
    yardShot(g, W, t, { z: 1.05, fx: 0, fy: 6, x: 0 }, () => { const nod = i => Math.sin(t * 7 + i * 2) > 0; for (const [i, a] of [[0, -4.6], [1, -2.9], [2, -1.2]]) artCel(g, 'yiyen' + i, a, 7.35, i === 1 ? 2.7 : 2.1, wolfArt, { t: t + i, alpha: i === 1, eat: nod(i) }, MOONLIGHT); feastTable(g, -2.9, 8.1, 1.05);
      actorCel(g, 'emrah', mix(1.6, 3.6, ease(t, 8.3, 9.4)), 7.9, 3.7, emrahCel, { t, flow: -.2, pose: track(t, [[8, stride(t * 6, 14, 8, .05)], [9.3, stride(t * 6, 14, 8, .05)], [9.8, EM.open]], ease), face: { ...CALM, look: t < 9.5 ? -1 : .4, smile: 1, open: .2 } }, MOONLIGHT, 7.9); });
  },
];
const cineFeast = film('sofra', 12, [2.6, 5.6, 8.1], [.2, .14, .18], FEAST_SHOTS, ['nightSky', 'nightYard']);
STAGE_FILMS.stage6 = { dur: Infinity, end: 12, draw: cineFeast, at: [0, 2.6, 5.6, 8.1], song: () => songTale(40, [[3, 64, .7, 'lead', .07], [3.6, 71, 1.3, 'lead', .08], [4.8, 67, .7, 'lead', .05], [3.4, 59, 1.6, 'lead', .04], [5.7, 520, .6, 'roar', .35], ...Array.from({ length: 9 }, (_, i) => [5.8 + i * .22, 0, .1, 'drum', .4])]) };

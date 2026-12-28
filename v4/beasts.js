'use strict';
/* ---------- Ejderha: ortası (0,0), sola bakar, yaklaşık 380 birim geniş ---------- */
const SCALES = {
  jade: ['#7fe6b4', '#2a9a78', '#115548', '#08302f', '#ffcf7a', '#d9772e', '#ff9a4c', '#7a2432'],
  ember: ['#ffc07a', '#e0602f', '#8f2a2a', '#4a1424', '#fff0b0', '#f0a040', '#ffd27a', '#a83a2a'],
};

function drakeHead(g, { t = 0, open = 0, tone = 'jade' }) {
  const [hi, mid, low, deep, belly, bellyD] = SCALES[tone];
  // Boynuzlar
  fp(g, 'M4,-24 C22,-46 48,-54 74,-46 C52,-38 34,-26 18,-8Z', lg(g, 6, -20, 74, -48, '#6b4a3a', '#e8d0a8', '#fff6dc'), INK, 2.6);
  for (let i = 0; i < 4; i++) line(g, [[20 + i * 10, -31 - i * 4.4], [25 + i * 10, -22 - i * 4.8]], 'rgba(70,40,34,.55)', 1.8);
  fp(g, 'M10,-8 C26,-16 42,-16 56,-8 C40,-4 28,4 14,10Z', lg(g, 10, 0, 56, -8, '#6b4a3a', '#e8d0a8'), INK, 2.2);
  // Alt çene
  g.save(); g.rotate(-open * .42);
  fp(g, 'M10,2 L-54,8 Q-68,11 -62,18 Q-40,25 -14,24 Q8,24 14,12Z', lg(g, 0, 4, 0, 24, mid, low, deep), INK, 2.6);
  if (open > .1) fp(g, 'M4,5 L-50,9 Q-30,15 2,13Z', '#d9485a', '#6b1226', 1.4);
  for (let i = 0; i < 6; i++) fp(g, `M${-56 + i * 9},8.6 l3,-9 l3.4,8Z`, '#fff8e6', INK, 1);
  g.restore();
  // Kafatası
  fp(g, 'M20,-20 C6,-37 -16,-37 -31,-24 C-42,-24 -62,-20 -73,-10 C-80,-2 -74,8 -62,7 L-20,8 Q8,14 18,8 Q28,-4 20,-20Z', lg(g, -10, -36, 6, 14, hi, mid, low, deep), INK, 3);
  for (let i = 0; i < 7; i++) fp(g, `M${-65 + i * 8},6.4 l3,${i === 1 ? 12 : 8} l3.4,-8Z`, '#fff8e6', INK, 1);
  fp(g, 'M-73,-10 Q-66,-17 -58,-15', null, hi, 2.4); disc(g, -65, -7.6, 3.4, 2.4, '#120810');
  for (let i = 0; i < 9; i++) fp(g, `M${-46 + (i % 5) * 11},${-15 + Math.floor(i / 5) * 9} q4,5 8,0`, null, 'rgba(6,36,34,.45)', 1.6);
  for (let i = 0; i < 4; i++) fp(g, `M${-30 + i * 11},${-24 - (i % 3) * 3} l5,-11 l6,9Z`, belly, INK, 1.4);
  // Göz
  halo(g, -22, -15, 20, '255,170,40', .75);
  fp(g, 'M-34,-14 Q-24,-25 -11,-17 Q-20,-8 -34,-14Z', rg(g, -22, -16, 12, '#fffbd0', '#ffc93c', '#ff6a1f'), INK, 2.2);
  fp(g, 'M-22,-22 Q-18.6,-16 -22,-10.6 Q-25.4,-16 -22,-22Z', '#1a0610');
  fp(g, 'M-37,-17 Q-24,-31 -6,-20 Q-20,-23 -37,-17Z', low, INK, 1.8);
  // Yanak yelpazesi
  for (let i = 0; i < 3; i++) fp(g, `M14,${-8 + i * 7} l${24 - i * 3},${2 + i * 7} l-22,3Z`, i % 2 ? bellyD : belly, INK, 1.6);
}

function flameBreath(g, x, y, len, t, spread = .3) {
  lit(g, () => {
    for (let i = 0; i < 34; i++) {
      const p = (rnd(i) + t * 1.9) % 1, r = (8 + p * len * spread) * (1 - p * .25), rgb = p < .25 ? '255,246,190' : p < .6 ? '255,160,50' : '255,70,30';
      g.globalAlpha = (1 - p) * .75;
      g.drawImage(dotOf(rgb), x - p * len - r, y + (rnd(i + 9) - .5) * p * len * spread * 1.5 + p * p * len * .12 - r, r * 2, r * 2);
    }
  });
}

function drake(g, { t = 0, speed = 6, open = 0, tone = 'jade', hurt = 0 }) {
  const [hi, mid, low, deep, belly, bellyD, webA, webB] = SCALES[tone];
  const f = Math.sin(t * speed), wy = .62 + f * .42, sway = Math.sin(t * 2.3) * 8;
  const wing = (x, y, sx, dim) => {
    g.save(); g.translate(x, y); g.scale(sx, wy);
    fp(g, 'M0,4 C8,-58 28,-112 70,-154 C96,-134 128,-122 172,-122 C150,-100 144,-82 150,-58 C126,-64 110,-54 106,-32 C84,-42 66,-32 60,-8 C38,-14 16,-6 0,4Z', rg(g, 20, -20, 180, webA, bellyD, webB, deep), INK, 3);
    for (const d of ['M70,-154 Q128,-110 150,-58', 'M70,-154 Q100,-90 106,-32', 'M70,-154 Q74,-80 60,-8']) { fp(g, d, null, INK, 5); fp(g, d, null, dim ? low : mid, 2.4); }
    fp(g, 'M0,4 C8,-58 28,-112 70,-154 C90,-140 130,-124 172,-122', null, INK, 9); fp(g, 'M0,4 C8,-58 28,-112 70,-154 C90,-140 130,-124 172,-122', null, dim ? low : mid, 5);
    fp(g, 'M66,-150 l2,-18 l9,14Z', '#fff0cf', INK, 1.6);
    g.restore();
  };
  wing(-8, -18, -.86, true);
  // Kuyruk
  fp(g, `M44,-20 C98,-18 128,${26 + sway} 166,${10 + sway} C178,${4 + sway} 184,${-8 + sway} 182,${-22 + sway} C200,${-6 + sway} 200,${20 + sway} 180,${32 + sway} C138,${54 + sway} 96,36 46,38Z`, lg(g, 60, -20, 90, 44, hi, mid, low, deep), INK, 3);
  fp(g, `M182,${-18 + sway} l-16,-16 l15,-26 l21,22 l-10,20Z`, lg(g, 166, -50, 204, -20, belly, bellyD), INK, 2.4);
  for (const [x, y] of [[104, 34], [38, 40]]) {
    limb(g, [[x === 38 ? 36 : 58, 24], [x === 38 ? 52 : 74, 50], [x === 38 ? 40 : 62, 70]], 13, low);
    for (let i = -1; i < 2; i++) { const cx = x === 38 ? 40 : 62; fp(g, `M${cx + i * 6 - 2},70 l-3,14 l7,-10Z`, '#fff0cf', INK, 1.4); }
  }
  // Boyun, gövde ve karın pulları
  fp(g, 'M-104,-86 C-78,-84 -56,-62 -40,-44 C-10,-52 34,-40 62,-18 C82,2 76,34 50,42 C16,56 -34,52 -56,28 C-74,6 -84,-28 -108,-46Z', lg(g, -20, -56, 0, 54, hi, mid, low, deep), INK, 3.2);
  fp(g, 'M-107,-52 C-86,-34 -78,2 -58,26 C-34,50 14,54 48,42 C20,42 -16,36 -36,14 C-56,-10 -72,-42 -104,-62Z', lg(g, -60, -20, -20, 50, belly, bellyD), INK, 1.8);
  for (let i = 0; i < 9; i++) { const p = i / 8, x = mix(-98, 24, p), y = mix(-52, 44, Math.sin(p * 1.57)); fp(g, `M${x - 6},${y + 6} Q${x + 6},${y + 2} ${x + 12},${y - 10 + p * 4}`, null, 'rgba(110,50,30,.5)', 1.8); }
  for (let i = 0; i < 26; i++) { const x = -30 + (i % 9) * 11 + Math.floor(i / 9) * 5, y = -32 + Math.floor(i / 9) * 14 + (i % 9) * 2.4; fp(g, `M${x},${y} q4.5,6 9,0`, null, i % 3 ? 'rgba(5,38,36,.4)' : 'rgba(200,255,225,.35)', 1.7); }
  for (let i = 0; i < 9; i++) { const p = i / 8, x = mix(-92, 58, p), y = -80 + Math.sin(p * 2.6) * 34 + p * 32 - (p > .45 ? (p - .45) * 10 : 0); fp(g, `M${x - 6},${y + 6} l5,-17 l10,14Z`, belly, INK, 1.8); }
  limb(g, [[-34, 26], [-44, 50], [-30, 68]], 13, mid);
  for (let i = -1; i < 2; i++) fp(g, `M${-30 + i * 6 - 2},68 l-3,14 l7,-10Z`, '#fff0cf', INK, 1.4);
  wing(6, -20, 1, false);
  g.save(); g.translate(-104, -66); g.rotate(Math.sin(t * 2) * .06); drakeHead(g, { t, open, tone }); g.restore();
  if (hurt) { g.save(); g.globalAlpha = .55; lit(g, () => halo(g, -10, -10, 150, '255,240,220', .8)); g.restore(); }
}

/* ---------- Oyun içi karakterler: 1x1'lik kutu, ayaklar y≈0.93 ---------- */
// Emrah
function gear(g, mx, my, px, py, d, t) { // oyundaki küçük multimetre: gövde (mx,my), uçlar (px,py), d: uçların yönü
  const z = Math.floor(t * 16), tip = px + d * .17, r = i => (rnd(z + i) - .5) * .13;
  const P = Array.from({ length: 9 }, (_, i) => [mix(mx, px, i / 8), mix(my, py, i / 8) + Math.sin(i / 8 * 3.14) * .1]); line(g, P, '#7a1426', .045); line(g, P, '#e8404e', .025);
  const c = P[Math.floor(t * 9) % 9]; disc(g, c[0], c[1], .035, .035, '#c9fbff');
  box(g, mx - .085, my - .11, .17, .24, .035, '#3b2450'); box(g, mx - .065, my - .09, .13, .2, .025, '#ffc23a'); box(g, mx - .045, my - .07, .09, .06, .01, '#12525a'); disc(g, mx, my + .05, .028, .028, '#23272f');
  line(g, [[px, py], [tip, py - .07]], '#d8323f', .05); line(g, [[px, py + .02], [tip, py + .04]], '#20242c', .05);
  disc(g, tip + d * .06, py - .02, .13, .13, 'rgba(40,120,255,.4)'); line(g, [[tip, py - .07], [tip + d * .1, py - .02], [tip, py + .04]], '#1d4fd8', .06); line(g, [[tip, py - .07], [tip + d * (.06 + r(1)), py - .04 + r(2)], [tip + d * (.07 + r(3)), py + r(4)], [tip, py + .04]], '#d8fcff', .03); line(g, [[tip + d * .04, py - .02], [tip + d * .13, py + r(5)], [tip + d * .22, py + r(6)]], '#4fe0ff', .035);
}
function hero(g, { dx = 0, dy = 1, step = 0, t = 0 } = {}) {
  const w = Math.sin(t * 6) * .04, back = dy === -1, s = -dx * .2;
  const cape = () => {
    poly(g, [[.27, .48], [.73, .48], [.84 + s + w, .86], [.64 + s + w, .82], [.5 + s, .9 + w], [.34 + s + w, .82], [.16 + s + w, .86]], '#c22f45');
    poly(g, [[.5, .48], [.73, .48], [.84 + s + w, .86], [.64 + s + w, .82]], '#8a1a35');
  };
  if (!back) cape();
  for (const [x, k] of [[.32, step], [.53, -step]]) { const y = .74 + Math.min(0, k * .07); box(g, x, y, .15, .15, .03, '#b59a74'); box(g, x - .01, y + .12, .18, .07, .03, '#f4f7fb'); }
  poly(g, [[.21, .5], [.79, .5], [.67, .79], [.33, .79]], '#34456c');
  if (!back) { poly(g, [[.41, .5], [.59, .5], [.55, .79], [.45, .79]], '#8fc0f2'); disc(g, .66, .59, .03, .03, '#ffd34f'); }
  for (const k of [-1, 1]) { const ax = .5 + k * .3 + s * .1, ay = .66 - k * step * .05; line(g, [[.5 + k * .25, .54], [ax, ay]], '#26365a', .12); disc(g, ax, ay + .05, .05, .05, '#e2b189'); }
  if (back) cape();
  gear(g, .5 - (dx < 0 ? -1 : 1) * (.3 + s * dx * .1), .7, .5 + (dx < 0 ? -1 : 1) * .32, .68, dx < 0 ? -1 : 1, t);
  const o = dx * .05;
  for (const k of [-1, 1]) disc(g, .5 + k * .225, .33, .04, .06, '#bd8560');
  box(g, .285, .1, .43, .42, .16, back ? '#1c1418' : '#ecc09a');
  if (!back) {
    poly(g, [[.29, .36], [.39, .39], [.61, .39], [.71, .36], [.68, .47], [.58, .52], [.42, .52], [.32, .47]], 'rgba(38,24,30,.3)');
    for (const k of [-1, 1]) { disc(g, .5 + k * .095 + o, .31, .035, .045, '#1a1014'); line(g, [[.5 + k * .045 + o, .24], [.5 + k * .15 + o, .235]], '#1c1418', .035); }
    line(g, [[.405 + o, .45], [.43 + o, .405], [.5 + o, .395], [.57 + o, .405], [.595 + o, .45]], 'rgba(28,18,22,.8)', .028);
  }
  poly(g, [[.27, .32], [.24, .13], [.36, .01], [.56, -.03], [.73, .04], [.77, .18], [.73, .32], [.7, .19], [.52, .18], [.36, .13], [.31, .2]], '#1c1418');
  line(g, [[.38, .08], [.52, .1], [.66, .09]], '#5a484e', .025);
}

function wolf(g, { t = 0, dx = 0, dy = 0, angry = false } = {}) {
  const w = Math.sin(t * 12) * .03, o = dx * .04;
  disc(g, .5, .9, .32, .06, 'rgba(10,6,28,.45)');
  fp(g, `M.72,.72 C.95,.7 1,.5 ${.9 + w},.4 C.84,.5 .78,.56 .68,.6Z`, '#6d7c96', INK, .03);
  for (const x of [.33, .6]) box(g, x, .72 + (x < .5 ? w : -w), .1, .19, .03, '#4d5a73');
  fp(g, 'M.26,.62 Q.5,.44 .74,.62 L.7,.84 Q.5,.92 .3,.84Z', '#6d7c96', INK, .03); fp(g, 'M.4,.66 L.5,.86 L.6,.66Z', '#dfe7f2');
  fp(g, 'M.2,.36 L.2,.04 L.4,.18 L.6,.18 L.8,.04 L.8,.36 L.9,.5 L.72,.56 L.5,.74 L.28,.56 L.1,.5Z', '#8796b0', INK, .035);
  poly(g, [[.25, .13], [.35, .21], [.26, .27]], '#e8a0a8'); poly(g, [[.75, .13], [.65, .21], [.74, .27]], '#e8a0a8');
  poly(g, [[.3 + o, .48], [.5 + o, .36], [.7 + o, .48], [.5 + o, .7]], '#eef3fa');
  for (const k of [-1, 1]) poly(g, [[.5 + k * .06 + o, .4], [.5 + k * .24 + o, .3], [.5 + k * .2 + o, .42]], angry ? '#ff4a3a' : '#ffd34f');
  disc(g, .5 + o, .56, .055, .04, '#1a1220'); poly(g, [[.44 + o, .62], [.47 + o, .62], [.455 + o, .69]], '#fff'); poly(g, [[.56 + o, .62], [.53 + o, .62], [.545 + o, .69]], '#fff');
}

function lion(g, { t = 0, dx = 0, angry = false } = {}) {
  const w = Math.sin(t * 9) * .02, o = dx * .04;
  disc(g, .5, .92, .34, .06, 'rgba(10,6,28,.45)');
  line(g, [[.72, .8], [.92, .7], [.93 + w, .52]], '#d99a3e', .05); disc(g, .93 + w, .5, .06, .07, '#7a3216');
  for (const x of [.32, .58]) box(g, x, .74 + (x < .5 ? w * 1.5 : -w * 1.5), .12, .18, .04, '#c4842e');
  disc(g, .5, .72, .24, .18, '#e0a548');
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = .4 + (i % 2) * .05 + w; poly(g, [[.5 + Math.cos(a - .26) * .26, .4 + Math.sin(a - .26) * .26], [.5 + Math.cos(a) * r, .4 + Math.sin(a) * r], [.5 + Math.cos(a + .26) * .26, .4 + Math.sin(a + .26) * .26]], i % 2 ? '#7a3216' : '#a8481c'); }
  disc(g, .5, .4, .3, .3, '#a8481c');
  for (const k of [-1, 1]) { disc(g, .5 + k * .2, .2, .075, .075, '#e0a548'); disc(g, .5 + k * .2, .21, .04, .04, '#7a3216'); }
  disc(g, .5 + o * .5, .41, .23, .23, '#f0bb5c'); disc(g, .43 + o, .5, .085, .07, '#fff0cc'); disc(g, .57 + o, .5, .085, .07, '#fff0cc');
  for (const k of [-1, 1]) { disc(g, .5 + k * .1 + o, .36, .035, .042, angry ? '#d92a1c' : '#2a140c'); line(g, [[.5 + k * .04 + o, .3], [.5 + k * .16 + o, .27]], '#7a3216', .03); }
  poly(g, [[.44 + o, .42], [.56 + o, .42], [.5 + o, .49]], '#5a2414'); poly(g, [[.44 + o, .55], [.48 + o, .55], [.46 + o, .63]], '#fff'); poly(g, [[.56 + o, .55], [.52 + o, .55], [.54 + o, .63]], '#fff');
}

function eagle(g, { t = 0, angry = false } = {}) {
  const f = Math.sin(t * (angry ? 22 : 12)) * .13;
  disc(g, .5, .95, .24, .04, 'rgba(10,6,28,.35)');
  for (const s of [-1, 1]) {
    const X = v => .5 + s * v;
    poly(g, [[X(.1), .4], [X(.36), .2 - f], [X(.66), .24 - f], [X(.62), .4 - f * .6], [X(.56), .42 - f * .4], [X(.52), .54 - f * .3], [X(.44), .52], [X(.38), .64], [X(.3), .58], [X(.12), .68]], '#5a3a26');
    line(g, [[X(.14), .44], [X(.36), .28 - f], [X(.6), .3 - f]], '#a87444', .045);
  }
  poly(g, [[.4, .74], [.6, .74], [.66, .94], [.5, .88], [.34, .94]], '#f4efe6');
  disc(g, .5, .58, .16, .22, '#6b4530'); for (let i = 0; i < 3; i++) line(g, [[.42, .54 + i * .08], [.5, .58 + i * .08], [.58, .54 + i * .08]], '#a87444', .025);
  disc(g, .5, .32, .16, .16, '#fbf7ef');
  for (const k of [-1, 1]) { disc(g, .5 + k * .07, .3, .035, .038, angry ? '#ff3d2a' : '#ffc93c'); disc(g, .5 + k * .07, .3, .016, .02, '#1a1014'); line(g, [[.5 + k * .02, .27], [.5 + k * .13, .235]], '#4a2e1c', .03); }
  poly(g, [[.44, .34], [.56, .34], [.53, .43], [.5, .49], [.47, .43]], '#ffb52e');
}

// Ejderhayı 1x1'lik kutuya sığdırır; dx yürüdüğü yön
function drakeSprite(g, { t = 0, dx = 0, tone = 'jade', size = 1, hurt = 0, open = 0 }) {
  g.save(); g.translate(.5, .5); g.scale((dx > 0 ? -1 : 1) * size / 270, size / 270); drake(g, { t, speed: 9, tone, hurt, open }); g.restore();
}

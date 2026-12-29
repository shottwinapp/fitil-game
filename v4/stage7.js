'use strict';
/* 7. bölüm, Muhafız alayı: şatonun taş salonu, fener ışığıyla devriye gezen muhafızlar ve bölüm öncesi film.
   Salonun zemini, sütunları ve film dekoru 8, 9 ve 10. bölümde başka renklerle yeniden kullanılır. */

/* ---------- Şato salonları; 1 birim bir kare ---------- */
const HALLS = { // floor: iki döşeme, line: derz, wall: çevre duvar, pillar: kenar, koyu, orta, açık, top: sütun başı süsü
  guards: { floor: ['#a88a78', '#b59884'], line: '#7c6060', wall: ['#3a2a44', '#6a4f68', '#876a80'], pillar: ['#33243e', '#6f5a72', '#94809a', '#c4b2c0'], gem: '#ffb84d', light: '255,200,120' },
  knights: { floor: ['#7f8fb4', '#a3b1cd'], line: '#56648c', wall: ['#232a52', '#44508a', '#6272ac'], pillar: ['#232a52', '#7f8cb4', '#b7c2dc', '#eef2fa'], gem: '#d8424e', light: '190,214,255' },
  forge: { floor: ['#54323f', '#613b46'], line: '#33202c', wall: ['#1d1219', '#4a2a36', '#6b3c40'], pillar: ['#170d14', '#4a333e', '#6b4a50', '#93686a'], gem: '#ff8a3c', light: '255,130,60' },
  roof: { floor: ['#6f6690', '#7a7199'], line: '#4c4470', wall: ['#241d42', '#4c4272', '#695d92'], pillar: ['#241d42', '#5e5484', '#877cac', '#b9afd2'], gem: '#8de8ff', light: '200,190,255' },
};
function hallGround(g, name) {
  const H = HALLS[name]; g.fillStyle = H.line; g.fillRect(0, 0, COLS, ROWS);
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) { const s = x * 11 + y * 5; box(g, x + .015, y + .015, .97, .97, .05, H.floor[(x + y) % 2]); box(g, x + .06, y + .05, .4 + rnd(s) * .4, .07, .03, 'rgba(255,255,255,.13)'); if (rnd(s + 2) > .62) line(g, [[x + .2 + rnd(s) * .3, y + .1], [x + .35 + rnd(s + 1) * .3, y + .4], [x + .3 + rnd(s + 4) * .4, y + .7]], H.line, .022); }
  for (let i = 0; i < 36; i++) { const x = rnd(i) * COLS, y = rnd(i + 50) * ROWS, r = .8 + rnd(i + 90) * 1.4, c = [H.light, '30,16,50'][i % 2]; disc(g, x, y, r, r * .7, rg(g, x, y, r, `rgba(${c},.2)`, `rgba(${c},0)`)); }
  if (name === 'guards') carpet(g, ['#7a2434', '#a8384a', '#e8b85c']); if (name === 'knights') carpet(g, ['#7a1f2e', '#c23a48', '#fff4dc']);
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (isWall(x, y)) pillarAt(g, x, y, H, x * 13 + y * 7);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!x || !y || x === COLS - 1 || y === ROWS - 1) brickAt(g, x, y, H.wall, x * 5 + y * 9);
  for (let x = 2; x < COLS; x += 3) for (const y of [0, ROWS - 1]) if (y || name !== 'roof') { const c = `rgba(${H.light},`; disc(g, x + .5, y + .5, 1.5, 1.2, rg(g, x + .5, y + .5, 1.5, c + '.4)', c + '0)')); box(g, x + .43, y + .5, .14, .36, .04, '#3a2114'); poly(g, [[x + .36, y + .52], [x + .4, y + .26], [x + .5, y + .08], [x + .6, y + .26], [x + .64, y + .52]], '#ff8a3c'); poly(g, [[x + .43, y + .5], [x + .5, y + .24], [x + .57, y + .5]], '#fff0b8'); }
}
function carpet(g, [a, b, c]) { for (const y of [1, ROWS - 2]) { g.fillStyle = a; g.fillRect(1, y + .14, COLS - 2, .72); g.fillStyle = b; g.fillRect(1, y + .2, COLS - 2, .6); for (let x = 1; x < COLS - 1; x++) poly(g, [[x + .5, y + .32], [x + .68, y + .5], [x + .5, y + .68], [x + .32, y + .5]], c); } }
function brickAt(g, x, y, [a, b, c], s) { g.fillStyle = a; g.fillRect(x, y, 1.02, 1.02); for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) box(g, x + .04 + i * .48 - (r % 2) * .02, y + .05 + r * .32, .44, .27, .04, rnd(s + r * 3 + i) > .5 ? b : c); }
function pillarAt(g, x, y, H, s) { // kırılmayan taş sütun
  const [e, low, mid, hi] = H.pillar; disc(g, x + .56, y + .88, .46, .12, 'rgba(14,8,26,.45)'); box(g, x + .05, y + .68, .9, .28, .06, e); box(g, x + .09, y + .71, .82, .2, .04, low);
  box(g, x + .13, y + .26, .74, .54, .05, e); for (let i = 0; i < 4; i++) box(g, x + .17 + i * .167, y + .3, .145, .46, .05, i < 2 ? mid : low);
  box(g, x + .03, y + .02, .94, .4, .08, e); box(g, x + .07, y + .05, .86, .3, .06, mid); box(g, x + .11, y + .08, .78, .16, .05, hi);
  poly(g, [[x + .5, y + .08], [x + .62, y + .2], [x + .5, y + .32], [x + .38, y + .2]], e); poly(g, [[x + .5, y + .11], [x + .59, y + .2], [x + .5, y + .29], [x + .41, y + .2]], H.gem);
}
function hallBack(g, w, h, t, name) { const H = HALLS[name]; g.fillStyle = H.wall[0]; g.fillRect(0, 0, w, h); g.scale(t, t); for (let y = 0; y < h / t + 1; y++) for (let x = 0; x < w / t + 1; x++) brickAt(g, x, y, H.wall, x * 3 + y * 7); g.fillStyle = 'rgba(14,8,30,.72)'; g.fillRect(0, 0, w / t + 1, h / t + 1); }
function guardBox(g, s) { // kırılabilenler: fıçı, sandık, un çuvalı
  if (s < 2) return bridgeBox(g, s);
  disc(g, .5, .88, .4, .1, 'rgba(14,8,26,.45)'); fp(g, 'M.2,.9 C.04,.7 .1,.42 .36,.32 L.34,.16 L.5,.22 L.66,.14 L.64,.32 C.9,.42 .96,.7 .8,.9 Q.5,.98 .2,.9Z', '#d9bd8c', '#4a2f24', .045); fp(g, 'M.26,.8 C.18,.64 .22,.5 .36,.42', null, '#f6e4bc', .06); line(g, [[.35, .32], [.65, .32]], '#8a4a2c', .06); fp(g, 'M.5,.46 L.6,.62 L.5,.78 L.4,.62Z', '#b5763c', '#8a4a2c', .02);
}

/* ---------- Muhafızlar: fenerin ışığı düz önünü aydınlatır; seni görürse düdük çalıp koşar ---------- */
function beamOf(b, reach) { // fenerin aydınlattığı kareler
  const out = [], x = Math.round(b.x), y = Math.round(b.y);
  for (let i = 0; i <= reach; i++) { const a = x + b.dx * i, c = y + b.dy * i; if (isWall(a, c) || i && (crystals.has(key(a, c)) || orbAt(a, c))) break; out.push([a, c]); }
  return out;
}
const canSpot = b => player.safe <= 0 && beamOf(b, FOES[b.type].sees).some(([x, y]) => x === Math.round(player.x) && y === Math.round(player.y));
function whistle(vol) { for (const d of [0, .16]) { tone(1900, 2300, .13, 'square', vol, d); tone(2300, 1900, .1, 'square', vol * .6, d + .06); } }
const trail = () => tough ? 3.2 : 2.4; // kaç saniye daha izini sürer
let lastShout = -9;
function shoutHalt(b) { // herkes aynı anda bağırmasın
  if (Math.abs(clock - lastShout) < .8) return;
  lastShout = clock; shoutNow(FOES[b.type].captain ? .75 : .6, b.x - player.x, FOES[b.type].captain ? .86 : .96 + (b.skin % 4) * .05);
}
function guardStep(dt) {
  for (const b of foes) facing(b, () => {
    b.lost = Math.max(0, (b.lost || 0) - dt); b.look = Math.max(0, (b.look || 0) - dt); b.shout = Math.max(0, (b.shout || 0) - dt);
    if (!b.dx && !b.dy) b.dx = 1;
    const seen = canSpot(b); b.near = seen ? trail() : Math.max(0, (b.near || 0) - dt); // köşeyi dönünce bir süre daha izini sürer
    if (!seen && !(b.hunt && b.near > 0)) return;
    const at = { x: Math.round(player.x), y: Math.round(player.y) };
    if (b.hunt) Object.assign(b.hunt, at);
    else if (!(b.hiss > 0)) { b.hiss = FOES[b.type].hiss; b.mark = at; b.shout = 1.3; whistle(.05); shoutHalt(b); }
    else b.mark = at;
  });
}
function stepGuard(b, kind, dt, free) {
  if (b.hiss > 0) {
    if ((b.hiss -= dt) > 0) return true;
    for (const o of foes) if (o === b || kind.captain && Math.hypot(o.x - b.x, o.y - b.y) < 6 && !(o.hiss > 0)) { o.near = trail(); o.hunt = { ...b.mark }; o.look = o.lost = 0; } // komutan yanındakileri de çağırır
  }
  if (b.hunt) {
    const way = (b.fx !== b.hunt.x || b.fy !== b.hunt.y) && wayTo(b, free, b.hunt.x, b.hunt.y);
    if (player.safe > 0 || !way || !free(b.fx + way[0], b.fy + way[1])) { b.hunt = null; b.lost = 1.5; return true; }
    [b.dx, b.dy] = way; b.tx = b.fx + b.dx; b.ty = b.fy + b.dy; return true;
  }
  if (b.lost > 0) { if (Math.floor(b.lost * 2.7) !== Math.floor((b.lost + dt) * 2.7)) [b.dx, b.dy] = [-b.dy, b.dx]; return true; } // çevresine bakınır
  if (b.look > 0) return true;
  if (b.turned) b.turned = false;
  else if (!free(b.fx + b.dx, b.fy + b.dy) || Math.random() < (tough ? .22 : .14)) { // köşede durup döner; ara sıra (seek) Emrah'ın olduğu yana
    const ways = DIRS.filter(([x, y]) => free(b.fx + x, b.fy + y)), on = ways.filter(([x, y]) => x !== -b.dx || y !== -b.dy), near = ([x, y]) => Math.hypot(player.x - b.fx - x, player.y - b.fy - y), pick = Math.random() < (kind.seek || 0) ? [...on].sort((p, q) => near(p) - near(q))[0] || ways[0] : (on.length ? on : ways)[Math.floor(Math.random() * (on.length || ways.length))];
    if (!pick) return true;
    if (pick[0] !== b.dx || pick[1] !== b.dy) { [b.dx, b.dy] = pick; b.look = .4; b.turned = true; return true; }
  }
  if (free(b.fx + b.dx, b.fy + b.dy)) { b.tx = b.fx + b.dx; b.ty = b.fy + b.dy; }
  return true;
}
function guardLive(g) { // fener ışıkları karakterlerin altında
  for (const b of foes) if (b.dx || b.dy) {
    const T = beamOf(b, FOES[b.type].sees), n = T.length - .5 - Math.max(0, (b.x - Math.round(b.x)) * b.dx + (b.y - Math.round(b.y)) * b.dy), hot = b.hiss > 0 || b.hunt;
    g.save(); g.translate(b.x + .5, b.y + .55); g.rotate(Math.atan2(b.dy, b.dx)); const c = hot ? '255,90,70' : '255,226,130', k = g.createLinearGradient(0, 0, Math.max(.6, n), 0); k.addColorStop(0, `rgba(${c},.75)`); k.addColorStop(.75, `rgba(${c},.42)`); k.addColorStop(1, `rgba(${c},.12)`);
    poly(g, [[.1, -.14], [Math.max(.5, n), -.46], [Math.max(.5, n), .46], [.1, .14]], k); g.restore();
  }
}
LANDS.guards = { ground: g => hallGround(g, 'guards'), back: (g, w, h, t) => hallBack(g, w, h, t, 'guards'), bush: guardBox, live: guardLive, step: guardStep, reset: () => voxOf('halt'), glow: '255,230,180,.32', dust: '#c98444' };

function guardArt(g, { t = 0, step = 0, dx = 0, dy = 1, captain = false, mad = false, dizzy = false }) { // 1x1 kutuda; miğfer, mızrak ve fener
  const edge = '#2a1c34', coat = captain ? ['#8a2438', '#c23a4e'] : ['#34507a', '#5478a8'], back = dy < 0, o = dx * .05, W = .5, side = dx < 0 ? -1 : 1;
  disc(g, .5, .95, .3, .055, 'rgba(14,8,26,.45)');
  const spear = () => { const x = W - side * .33; line(g, [[x, .95], [x - side * .02, -.02]], edge, .075); line(g, [[x, .94], [x - side * .02, 0]], '#a8703c', .04); poly(g, [[x - side * .02 - .075, .06], [x - side * .02, -.2], [x - side * .02 + .075, .06]], edge); poly(g, [[x - side * .02 - .045, .04], [x - side * .02, -.13], [x - side * .02 + .045, .04]], '#eef2fa'); disc(g, x, .62, .065, .06, edge); disc(g, x, .62, .045, .04, '#e2b189'); };
  if (!back) spear();
  for (const s of [-1, 1]) { const y = .76 - Math.max(0, s * step) * .06; box(g, W + s * .12 - .08, y, .16, .18, .05, edge); box(g, W + s * .12 - .055, y + .01, .11, .15, .035, '#4a3a52'); }
  fp(g, 'M.27,.5 Q.5,.4 .73,.5 L.78,.82 Q.5,.9 .22,.82Z', coat[1], edge, .04); fp(g, 'M.27,.5 Q.36,.45 .42,.46 L.38,.85 L.22,.82Z', coat[0]); if (!back) { box(g, .46, .47, .08, .38, .02, captain ? '#ffd86a' : '#e8dcc0'); box(g, .26, .69, .48, .06, .02, '#4a2f24'); disc(g, .5, .72, .04, .035, '#ffd86a'); } if (captain) for (const s of [-1, 1]) disc(g, W + s * .24, .51, .075, .05, '#ffd86a');
  // Yüz ve miğfer
  disc(g, W, .33, .215, .2, edge); disc(g, W, .33, .185, .17, back ? '#8a96b0' : '#ecc09a');
  if (!back) { for (const s of [-1, 1]) { const x = W + s * .08 + o; if (dizzy) { line(g, [[x - .03, .31], [x + .03, .37]], edge, .02); line(g, [[x + .03, .31], [x - .03, .37]], edge, .02); } else { disc(g, x, .34, .03, .038, '#fff'); disc(g, x + o * .3, .345, .017, .026, '#1a1220'); line(g, mad ? [[x - s * .04, .315], [x + s * .045, .275]] : [[x - .04, .29], [x + .04, .29]], edge, .025); } } fp(g, `M${.4 + o},.43 Q${.5 + o},.37 ${.6 + o},.43 Q${.5 + o},.46 ${.4 + o},.43Z`, '#5a3a24'); if (mad) disc(g, W + o, .47, .04, .03, '#5a1220'); }
  fp(g, 'M.27,.3 C.27,.02 .73,.02 .73,.3 Q.5,.21 .27,.3Z', '#aab6cc', edge, .04); fp(g, 'M.33,.22 C.36,.1 .46,.08 .5,.08', null, '#f4f8ff', .035); box(g, .23, .255, .54, .065, .03, edge); box(g, .25, .265, .5, .04, .02, '#cbd4e4');
  fp(g, captain ? 'M.5,.1 C.4,-.2 .74,-.26 .8,-.02 C.7,-.06 .6,-.02 .5,.1Z' : 'M.46,.1 L.5,-.05 L.54,.1Z', captain ? '#ffd86a' : '#c23a4e', edge, .03);
  if (back) spear();
  { const x = W + side * .34, y = .66 + Math.sin(t * 6) * .012; halo(g, x, y + .08, .36, mad ? '255,100,80' : '255,220,120', .8); line(g, [[W + side * .24, .56], [x, y - .04]], edge, .11); line(g, [[W + side * .24, .56], [x, y - .04]], coat[1], .065); box(g, x - .085, y, .17, .2, .03, edge); box(g, x - .055, y + .03, .11, .14, .02, mad ? '#ff8a6a' : '#fff0a8'); line(g, [[x, y + .02], [x, y + .18]], edge, .018); poly(g, [[x - .09, y + .02], [x, y - .07], [x + .09, y + .02]], edge); }
}
function drawGuard(g, b) {
  const captain = b.type === 'captain', s = captain ? 1.22 : 1.05, mad = b.hiss > 0 || !!b.hunt;
  if (b.safe > 0 && Math.floor(clock * 12) % 2) g.globalAlpha = .45;
  g.save(); g.translate(.5, .96); g.scale(s, s); g.translate(-.5, -.95); guardArt(g, { t: clock, step: b.look > 0 || b.lost > 0 || b.hiss > 0 ? 0 : Math.sin(clock * (b.hunt ? 20 : 9)), dx: b.dx, dy: b.dy, captain, mad }); g.restore(); g.globalAlpha = 1;
  if (captain) for (let i = 0; i < b.hp; i++) disc(g, .5 + (i - (b.hp - 1) / 2) * .2, -.52, .07, .07, '#ff5f80');
  g.save(); g.translate(.5, -.42); if (b.shout > 0) balloon(g, TXT.halt, b.shout * 3); else if (b.lost > 0) balloon(g, '?', b.lost * 3); g.restore();
}

/* ---------- Salonların film dekoru ---------- */
function hallPlate(name, seed) { // kemerler, sütunlar, meşaleler, flamalar
  const H = HALLS[name], [e, low, mid, hi] = H.pillar;
  return [wide(-1, 12), 1, (q, w) => {
    q.fillStyle = lg(q, 0, -1, 0, 7, H.wall[0], H.wall[1], H.wall[2]); q.fillRect(-w / 2, -1, w, 12);
    for (let r = 0; r < 14; r++) for (let i = 0; i < w / 1.3 + 1; i++) if (rnd(r * 40 + i + seed) > .35) box(q, -w / 2 + i * 1.3 - (r % 2) * .65, -.9 + r * .55, 1.2, .47, .07, rnd(r + i * 9) > .5 ? 'rgba(255,240,230,.07)' : 'rgba(16,8,34,.13)');
    for (let i = -3; i < 4; i++) { const x = i * 4.4 + 2.2; // kemerli pencereler
      fp(q, `M${x - .95},4.9 L${x - .95},2.5 Q${x},.6 ${x + .95},2.5 L${x + .95},4.9Z`, lg(q, 0, 1.4, 0, 4.9, ...({ guards: ['#f3b27a', '#ffd9a0'], knights: ['#4a78c8', '#c8e0ff'], forge: ['#7a1f1c', '#ff8a3c'], roof: ['#3a3a7a', '#a89ad0'] }[name])), e, .16); line(q, [[x, 1.5], [x, 4.9]], e, .09); for (const y of [2.6, 3.7]) line(q, [[x - .95, y], [x + .95, y]], e, .07);
      if (name === 'knights') for (let k = 0; k < 8; k++) poly(q, [[x - .8 + (k % 2) * .9, 2.7 + (k >> 1) * .55], [x - .1 + (k % 2) * .9, 2.7 + (k >> 1) * .55], [x - .45 + (k % 2) * .9, 3.15 + (k >> 1) * .55]], ['rgba(216,66,78,.55)', 'rgba(255,214,110,.6)', 'rgba(90,190,150,.5)'][k % 3]);
      disc(q, x, 4, 2.6, 2.4, rg(q, x, 4, 2.6, `rgba(${H.light},.3)`, `rgba(${H.light},0)`)); }
    for (let i = -3; i < 5; i++) { const x = i * 4.4; box(q, x - .52, -1, 1.04, 7.8, .08, LINE); for (let k = 0; k < 4; k++) box(q, x - .46 + k * .235, -1, .215, 7.7, .06, [hi, mid, mid, low][k]); box(q, x - .75, 6.3, 1.5, .55, .08, LINE); box(q, x - .7, 6.35, 1.4, .42, .06, mid);
      if (name === 'guards' || name === 'knights') { const c = name === 'guards' ? ['#a8384a', '#ffd86a'] : ['#c23a48', '#ffffff']; fp(q, `M${x - .36},1.1 L${x + .36},1.1 L${x + .36},3.5 L${x},3 L${x - .36},3.5Z`, c[0], LINE, .05); if (name === 'knights') { box(q, x - .06, 1.45, .12, 1.2, .02, c[1]); box(q, x - .26, 1.8, .52, .12, .02, c[1]); } else poly(q, [[x, 1.5], [x + .2, 2], [x, 2.5], [x - .2, 2]], c[1]); }
      disc(q, x, 4.6, 1.9, 1.7, rg(q, x, 4.6, 1.9, 'rgba(255,190,100,.5)', 'rgba(255,160,70,0)')); box(q, x - .09, 4.7, .18, .6, .05, LINE); poly(q, [[x - .2, 4.75], [x - .13, 4.35], [x, 4], [x + .13, 4.35], [x + .2, 4.75]], '#ff8a3c'); poly(q, [[x - .1, 4.74], [x, 4.3], [x + .1, 4.74]], '#fff0b8'); }
    fp(q, `M${-w / 2},6.75 L${w / 2},6.75 L${w / 2},11 L${-w / 2},11Z`, lg(q, 0, 6.7, 0, 9, H.floor[1], H.floor[0], H.line), LINE, .06); for (let i = -16; i < 17; i++) line(q, [[i * .9, 6.8], [i * 1.7, 11]], 'rgba(20,10,34,.28)', .04); for (const y of [7.05, 7.5, 8.15, 9]) line(q, [[-w / 2, y], [w / 2, y]], 'rgba(20,10,34,.28)', .04);
    if (name === 'guards' || name === 'knights') { poly(q, [[-w / 2, 7.25], [w / 2, 7.25], [w / 2, 8.6], [-w / 2, 8.6]], 'rgba(168,40,60,.85)'); for (const y of [7.32, 8.5]) line(q, [[-w / 2, y], [w / 2, y]], '#ffd86a', .06); }
  }];
}
Object.assign(PLATES, { hallGuards: hallPlate('guards', 1) });
const hallShot = (g, W, t, cam, name, draw) => { deep(g, cam, 1, () => { plate(g, W, name); draw(); }); motes(g, W, t, 16, '255,220,160', 1.2); };
function lampBeam(g, x, y, len, hot, flip = -1) { lit(g, () => { const c = hot ? '255,90,70' : '255,226,130', k = g.createLinearGradient(x, 0, x + flip * len, 0); k.addColorStop(0, `rgba(${c},.6)`); k.addColorStop(1, `rgba(${c},.04)`); poly(g, [[x, y - .15], [x + flip * len, y - 1.7], [x + flip * len, y + 1.5], [x, y + .15]], k); }); }
const GUARD_SHOTS = [
  (g, W, t) => { // şatoya girer, alay nöbette
    const x = mix(-8.4, -4, ease(t, -.6, 2.4));
    hallShot(g, W, t, { z: 1 + ease(t, 0, 3) * .07, fx: 0, fy: 6, x: mix(-.8, .5, ease(t, 0, 3)) }, 'hallGuards', () => { for (let i = 0; i < 4; i++) artCel(g, 'er' + i, 2 + i * 1.75 + t * .25, 7.35, 2.7, guardArt, { t: t + i, step: Math.sin(t * 7), dx: 1 }, SUN); artCel(g, 'komutan', .1 + t * .25, 7.9, 3.4, guardArt, { t, step: Math.sin(t * 7), dx: 1, captain: true }, SUN);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.4, pose: t < 2.35 ? stride(t * 8, 26, 14, .14) : EM.stand, face: { ...CALM, look: 1, worry: ease(t, 1.3, 2.1) * .7, lid: 1.15 } }, SUN, 7.9); });
  },
  (g, W, t) => { // ışık üstüne düşer: Dur!
    const seen = t > 3.7, x = mix(4.8, 3.2, ease(t, 2.6, 3.7));
    hallShot(g, W, t, { z: 1.08, fx: 0, fy: 6, x: 0 }, 'hallGuards', () => { artCel(g, 'er', x, 7.9, 3.6, guardArt, { t, step: seen ? 0 : Math.sin(t * 8), dx: -1, mad: seen }, SUN); actorCel(g, 'emrah', -3, 7.9, 3.7, emrahCel, { t, flow: seen ? -.5 : -.2, pose: track(t, [[2.6, EM.stand], [3.75, EM.stand], [4, EM.fall]], settle), face: { ...CALM, look: 1, worry: seen ? 1 : .2, open: seen ? .8 : 0, lid: seen ? 1.35 : 1 } }, SUN, 7.9); lampBeam(g, x - 1.3, 7, seen ? 6.5 : 6.5 * ease(t, 3, 3.8), seen); if (seen) { g.save(); g.translate(x, 3.7); g.scale(1.6, 1.6); balloon(g, TXT.halt, (t - 3.7) * 5); g.restore(); } });
  },
  (g, W, t) => { // sütunun arkasına kaçar, izini kaybettirir
    const x = mix(3.4, -1.45, ease(t, 5, 5.8)), p = ease(t, 5.8, 7.2), lost = t > 7;
    hallShot(g, W, t, { z: 1.05, fx: 0, fy: 6, x: 0 }, 'hallGuards', () => { actorCel(g, 'emrah', x, 7.75, 3.6, emrahCel, { t, flow: .6 * (1 - ease(t, 5.6, 6)), pose: t < 5.8 ? stride(t * 13, 30, 18, -.2) : EM.crouch, face: { ...CALM, look: 1, worry: .6, lid: 1.2 } }, SUN);
      g.save(); g.translate(-.1, 0); box(g, -.95, -1, 1.9, 9.1, .1, LINE); const c = HALLS.guards.pillar; for (let k = 0; k < 4; k++) box(g, -.88 + k * .445, -1, .42, 9, .08, [c[3], c[2], c[2], c[1]][k]); box(g, -1.25, 7.5, 2.5, .75, .1, LINE); box(g, -1.17, 7.57, 2.34, .58, .08, c[2]); g.restore();
      const gx = mix(9, 3.9, p); artCel(g, 'er', gx, 7.95, 3.6, guardArt, { t, step: lost ? 0 : Math.sin(t * 18), dx: lost && Math.sin(t * 3) > 0 ? 1 : -1, mad: !lost }, SUN); if (lost) { g.save(); g.translate(gx, 3.8); g.scale(1.6, 1.6); balloon(g, '?', (t - 7) * 4); g.restore(); } });
  },
  (g, W, t) => { // arkasından bombayı bırakır
    const b = t - 10.6, x = track(t, [[8.2, -7.5], [9.4, -1.6], [9.7, -1.6], [10.4, -5]]);
    hallShot(g, W, t, { z: 1.05, fx: 0, fy: 6, x: b > 0 && b < .4 ? Math.sin(t * 70) * .07 : 0 }, 'hallGuards', () => { if (b < .05) { artCel(g, 'er', 1.6, 7.9, 3.6, guardArt, { t, step: 0, dx: 1 }, SUN); lampBeam(g, 2.9, 7, 6, false, 1); }
      if (t > 9.5 && b < 0) filmBomb(g, .2, 7.55, .32, -b / 1.1); filmBoom(g, 1, 6.6, b / .9, 2.1, ['#5478a8', '#aab6cc', '#ffd86a']);
      actorCel(g, 'emrah', x, 7.9, 3.7, emrahCel, { t, flow: -.2, pose: t < 9.35 ? stride(t * 7, 18, 10, .2) : t < 9.75 ? EM.crouch : t < 10.4 ? stride(-t * 11, 24, 14, -.1) : track(t, [[10.4, EM.stand], [11, EM.stand], [11.4, EM.cheer]], settle), face: { ...CALM, look: 1, smile: b > .3 ? 1 : .3, open: b > .3 ? .4 : 0, fierce: b < 0 ? .3 : 0 } }, SUN, 7.9); });
  },
];
const cineGuards = film('alay', 12, [2.6, 5, 8.2], [.2, .14, .18], GUARD_SHOTS, ['hallGuards']);
STAGE_FILMS.stage7 = { dur: Infinity, end: 12, draw: cineGuards, at: [0, 2.6, 5, 8.2], song: () => songTale(38, [...Array.from({ length: 6 }, (_, i) => [.1 + i * .42, 0, .12, 'drum', .4]), [3.7, 93, .12, 'lead', .07], [3.86, 95, .25, 'lead', .07], [4, 0, 1, 'halt', .6], [5.1, 1200, .5, 'breath', .3], [10.6, 0, .6, 'drum', .9], [10.6, 700, .7, 'breath', .5]]) };

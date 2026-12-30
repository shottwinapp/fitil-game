'use strict';
/* Savaş Zamanı: bir haritada 2-4 savaşçı. Oyunun tek `player` değişkeni sırayla her savaşçıya bağlanır, bölümlerin kuralları olduğu gibi çalışır.
   Savaşçıların adı ve çizimi rakipler.js'te, seçim ve sonuç sayfaları turnuva.js'te */

/* ---------- Durum ---------- */
let duel = null; // {men, place, done, fast, rain}: oynanan savaş; yoksa asıl oyun
const WAR_KIT = { maxOrbs: 1, range: 2, speed: 3.6, shield: true }; // kalkan: herkesin bir yanma hakkı var, ikincisinde elenir
const BRAINS = [ // rakibin ustalığı: bomb bomba koyma isteği, rest duraklama, near kaçış payı, kit farklı başlayan güçler (spare: yedek kalkan)
  { bomb: .5, rest: .3, near: 0, kit: { shield: false, speed: 3.1 } },
  { bomb: .8, rest: .1, near: 0, kit: { shield: false } },
  { bomb: .8, rest: .05, near: 0 },
  { bomb: .95, rest: 0, near: 1 },
  { bomb: .95, rest: 0, near: 1, kit: { maxOrbs: 2, range: 3, speed: 3.8 } },
  { bomb: 1, rest: 0, near: 1, kit: { maxOrbs: 2, range: 3, speed: 4, spare: 1 } },
];
const CUP_BRAINS = { normal: [0, 2, 4], hard: [1, 4, 5] }; // ilk tur, yarı final, final
const WAR_TIME = 120; // sonra ateş yağmuru başlar, kimse saklanamaz
const WAR_ITEMS = ['orb', 'orb', 'orb', 'orb', 'range', 'range', 'range', 'range', 'speed', 'speed', 'speed', 'shield', 'shield'];
const WAR_TINT = ['#ffd34f', '#ff6a5c', '#6ec8ff', '#8be07a'];
const WAR_CORNERS = [[1, 1], [13, 9], [13, 1], [1, 9]]; // ilki oyuncu, ikincisi tam karşısı
const WAR_FREE = WAR_CORNERS.flatMap(([x, y]) => { const a = x === 1 ? 1 : -1, b = y === 1 ? 1 : -1; return [[x, y], [x + a, y], [x, y + b], [x, y + 2 * b], [x + a, y + 2 * b]].map(String); });

function eachMan(fn) { // fn sırayla her savaşçı için çalışır; asıl oyunda yalnızca kahraman için
  if (!duel) return fn();
  const me = player;
  for (const p of duel.men) if (p.out === null) { player = p; fn(p); }
  player = me;
}
function facing(b, fn) { // hayvan kendisine en yakın savaşçıyı görür
  if (!duel) return fn();
  const me = player; let far = Infinity;
  for (const p of duel.men) if (p.out === null) { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < far) { far = d; player = p; } }
  const out = fn();
  player = me;
  return out;
}
const TAME = { speed: .78, hunt: .72, lunge: .8, sees: .75, hiss: 1.25, seek: .5 }; // savaşta asıl tehlike rakiptir: hayvanlar daha sakin
function tame() { for (const t in HARD) for (const k in HARD[t]) if (TAME[k]) FOES[t][k] = MILD[t][k] * TAME[k]; } // setHard her bölüm başında eski sayıları geri koyar
const placeName = n => n === ARENA ? WAR().mix : TXT.stages[n];

function startWar(ids, place, stage = null, timed = false) { // ids[0] oyuncu, ötekileri oyun oynatır; stage turnuvada 0 ilk tur, 1 yarı final, 2 final; timed ligde: süre bitince berabere
  unlockAudio();
  testing = false;
  const brain = BRAINS[stage === null ? (conf.hard ? 3 : 2) : CUP_BRAINS[conf.hard ? 'hard' : 'normal'][stage]];
  duel = { place, timed, done: 0, fast: 1, rain: 0, wave: 0, men: ids.map((id, n) => {
    const [x, y] = WAR_CORNERS[n];
    return { n, id, x, y, dx: 0, dy: y === 1 ? 1 : -1, moving: false, slide: 0, safe: 2, ...WAR_KIT, ...(n ? brain.kit : null), brain, out: null, score: 0, bombs: 0, boxes: 0, beasts: 0, items: 0, cause: null,
      bot: n ? { tx: x, ty: y, fx: x, fy: y, wait: .4 + Math.random() * .6, look: 0 } : null };
  }) };
  begin(place, { ...WAR_KIT }, 0);
  timeLeft = WAR_TIME;
  closeWar();
  setMode('play');
}
// Hayvanlar bütün savaşçılara benzer uzaklıkta başlar
function warFoes(open) {
  const men = duel.men.map(p => WAR_CORNERS[p.n]);
  for (const type of level.foes) {
    const fish = FOES[type].fish, rate = ([x, y], gap) => {
      if (fish && isSand(x, y) || foes.some(b => Math.abs(b.x - x) + Math.abs(b.y - y) < gap)) return Infinity;
      const d = men.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y)), near = Math.min(...d);
      return near < 5 ? Infinity : Math.max(...d) - near;
    };
    let spot = null;
    for (const gap of [3, 2, 1]) {
      const best = Math.min(...open.map(c => rate(c, gap)));
      if (best === Infinity) continue;
      const good = open.filter(c => rate(c, gap) <= best + 1);
      spot = good[Math.floor(Math.random() * good.length)]; break;
    }
    if (!spot && fish) spot = open.find(c => !isSand(...c)); // karışık haritanın göleti köşede
    if (!spot) continue;
    const b = newFoe(type, ...spot);
    b.den = false; b.rest = 3;
    foes.push(b);
  }
}

/* ---------- Kural: yanan elenir, son kalan kazanır ---------- */
function fallMan(cause) { // player o an yanan savaşçıdır
  player.out = clock; player.cause = cause;
  player.moving = false;
  burst(player.x, player.y, '#ffb84d', 20);
}
function warStep(dt) {
  const d = duel, left = d.men.filter(p => p.out === null);
  if (d.done > 0) { if ((d.done -= dt) <= 0) endWar(d.level ? null : left[0] || null); return; }
  if (left.length < 2) {
    for (const p of left) { p.safe = 9; p.moving = false; }
    d.done = 1.5; d.fast = 1; sfx.door(); return;
  }
  if (d.timed && timeLeft <= 0) { d.level = true; for (const p of left) { p.safe = 9; p.moving = false; } d.done = 1.5; sfx.item(); return; }
  if (d.men[0].out !== null && !d.skip && clock - d.men[0].out > .6) { d.skip = true; skipText(); } // izlemek istemeyen geçer
  if (d.men[0].out !== null && clock - d.men[0].out > 1) d.fast = 4; // oyuncu elendi: kalanların savaşı hızlı akar
  if (timeLeft > 0 || (d.rain -= dt) > 0) return;
  d.rain = 1.7; d.wave++;
  const free = [];
  for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) if (!isWall(x, y) && !crystals.has(key(x, y))) free.push([x, y]);
  const drops = new Set([...left.map(p => key(Math.round(p.x), Math.round(p.y))), ...shuffle(free).slice(0, d.wave * 9).map(String)]);
  for (const k of drops) { const [x, y] = k.split(',').map(Number); spores.push({ x, y, t: SPORE_WARN + SPORE_LIVE - Math.random() * .6 }); } // hepsi aynı anda düşmez, berabere az olur
}
function skipWar() { // "Geç": kalanların savaşı ekrana gelmeden, sessizce sonuna kadar oynanır
  const loud = conf.sound, t0 = performance.now(); conf.sound = false;
  try {
    while (duel && performance.now() - t0 < 700) for (let i = 0; i < 60 && duel; i++) update(STEP);
    if (duel) { const left = duel.men.filter(p => p.out === null), lucky = pickOne(left); for (const p of left) if (p !== lucky) p.out = clock; endWar(lucky); } // yavaş telefon beklemesin
  } finally { conf.sound = loud; }
}
function endWar(winner) {
  const { men, place, timed } = duel, stats = men.map(p => ({ id: p.id, n: p.n, bombs: p.bombs, boxes: p.boxes, beasts: p.beasts, items: p.items, time: WAR_TIME - timeLeft, cause: p.cause, out: p.out }));
  for (const s of stats) if (s.out !== null) s.time = Math.max(0, s.time - (clock - s.out));
  stats.sort((a, b) => (b.out ?? Infinity) - (a.out ?? Infinity));
  setMode('menu');
  warResult({ winner: winner && winner.id, stats, place, timed });
}

/* ---------- Rakiplerin aklı: tehlikeli kareleri ve zamanlarını bilir, güvenli yolu arar, bomba koymadan önce kaçışını hesaplar ---------- */
function blastCells(x, y, range) {
  const out = [[x, y]];
  for (const [dx, dy] of DIRS) for (let i = 1; i <= range; i++) {
    const a = x + dx * i, c = y + dy * i;
    if (isWall(a, c)) break;
    out.push([a, c]);
    if (crystals.has(key(a, c)) || orbAt(a, c)) break;
  }
  return out;
}
function dangers(me, extra) { // kare -> [[başlangıç, bitiş], ...] saniye sonra
  const D = new Map(), put = (x, y, a, b) => { const k = key(x, y), l = D.get(k); l ? l.push([a, b]) : D.set(k, [[a, b]]); };
  for (const f of flames.values()) put(f.x, f.y, 0, f.t);
  const list = orbs.filter(o => o.by === me.n || FUSE - o.t >= o.seen[me.n]).map(o => ({ x: o.x, y: o.y, t: o.t, cells: blastCells(o.x, o.y, duel.men[o.by].range) }));
  if (extra) list.push({ ...extra, t: FUSE, cells: blastCells(extra.x, extra.y, me.range) });
  for (let turn = 0; turn < list.length; turn++) for (const a of list) for (const b of list) if (a.t < b.t && a.cells.some(([x, y]) => x === b.x && y === b.y)) b.t = a.t; // zincirleme
  for (const o of list) for (const [x, y] of o.cells) put(x, y, o.t - .05, o.t + FLAME + .05);
  for (const v of level.vents || []) { const t = ventTime(v), s = VENT_CYCLE - VENT_FIRE - t; put(v[0], v[1], Math.max(0, s), VENT_CYCLE - t); }
  for (const q of spores) put(q.x, q.y, Math.max(0, q.t - SPORE_LIVE), q.t);
  for (const b of foes) {
    const kind = FOES[b.type];
    if (kind.high) {
      if (b.st === 'warn' || b.st === 'dive') { const s = b.wait + (b.st === 'warn' ? EAGLE_DIVE : 0); put(b.tx, b.ty, Math.max(0, s - .3), s + .4); }
      else if (b.st === 'ground') put(b.tx, b.ty, 0, 2);
      continue;
    }
    const keen = b.angry || b.hunt || b.hiss > 0 || b.mad > 0, pace = keen ? Math.max(kind.hunt || 0, kind.lunge || 0, kind.speed) : kind.speed;
    if (b.angry || b.hiss > 0) for (let i = 1; i <= 8; i++) { const x = b.tx + b.dx * i, y = b.ty + b.dy * i; if (isWall(x, y) || crystals.has(key(x, y))) break; put(x, y, 0, 1.5); } // atılacağı yol
    put(b.fx, b.fy, 0, 1);
    const seen = new Set([key(b.tx, b.ty)]), q = [[b.tx, b.ty, 0]]; // yürüyüp varabileceği yakın kareler
    while (q.length) {
      const [x, y, r] = q.shift();
      put(x, y, Math.max(0, (r - .9) / pace), (r + 1.4) / pace + .5);
      if (r < (keen ? 4 : 2)) for (const [dx, dy] of DIRS) { const a = x + dx, c = y + dy, k = key(a, c); if (!seen.has(k) && !isWall(a, c) && (kind.flies || !crystals.has(k)) && !orbAt(a, c)) { seen.add(k); q.push([a, c, r + 1]); } }
    }
  }
  return D;
}
const calmAt = (D, k, a, b) => !D.get(k)?.some(([s, e]) => a < e && b > s);
function wayMap(p, D, extra) { // gidilebilen kareler: kare -> {x, y, at, way}; way ilk adım
  const step = 1 / (p.speed * (swims() ? .9 : 1)), { fx, fy } = p.bot, from = { x: fx, y: fy, at: 0, way: null }, seen = new Map([[key(fx, fy), from]]), q = [from];
  while (q.length) {
    const c = q.shift();
    if (c.at > 5) break;
    for (const d of shuffle([...DIRS])) {
      const x = c.x + d[0], y = c.y + d[1], k = key(x, y), at = c.at + step;
      if (seen.has(k) || isWall(x, y) || crystals.has(k) || orbAt(x, y) || extra && extra.x === x && extra.y === y) continue;
      if (!calmAt(D, k, at - step * .6, at + step * .6)) continue;
      const n = { x, y, at, way: c.way || d };
      seen.set(k, n); q.push(n);
    }
  }
  return seen;
}
const haven = (D, n) => calmAt(D, key(n.x, n.y), n.at - .05, n.at + 3);
function think(p) {
  const b = p.bot, x = b.fx, y = b.fy, { bomb, rest, near } = p.brain, D = dangers(p), R = wayMap(p, D), here = R.get(key(x, y));
  const go = way => { if (!way) return; b.tx = x + way[0]; b.ty = y + way[1]; };
  const others = duel.men.filter(o => o !== p && o.out === null), at = o => [Math.round(o.x), Math.round(o.y)];
  const calm = haven(D, here);
  // Bomba: rakip, hayvan ya da kutu menzildeyse ve kaçacak yer varsa
  if (p.safe < 1.5 && !orbAt(x, y) && orbs.filter(o => o.by === p.n).length < p.maxOrbs && calmAt(D, key(x, y), 0, .5)) {
    const cells = blastCells(x, y, p.range), hit = (a, c) => cells.some(([u, v]) => u === a && v === c);
    let want = 0;
    for (const o of others) { const [a, c] = at(o); if (hit(a, c)) want += 3; else if (Math.abs(a - x) + Math.abs(c - y) <= 2) want += 1.2; }
    for (const f of foes) if (!FOES[f.type].high && (hit(f.tx, f.ty) || hit(f.fx, f.fy))) want += 1;
    want += cells.filter(([a, c]) => crystals.has(key(a, c))).length;
    if (cells.some(([a, c]) => items.has(key(a, c)))) want -= 1.5; // güç kutusunu yakma
    if (want >= 1 && Math.random() < bomb) {
      const orb = { x, y }, D2 = dangers(p, orb), R2 = wayMap(p, D2, orb);
      const out = [...R2.values()].filter(n => n.way && n.at < FUSE - .35 && haven(D2, n)).sort((m, n) => m.at - n.at);
      if (out.length > near) { dropOrb(); return go(out[Math.min(out.length - 1, Math.floor(Math.random() * 2))].way); }
    }
  }
  const safe = [...R.values()].filter(n => haven(D, n));
  if (!calm) {
    if (safe.length) return go(safe.sort((m, n) => m.at - n.at)[0].way);
    let best = null, late = -1; // kaçış yok: ateşin en geç geleceği kare
    for (const n of R.values()) { const s = Math.min(9, ...(D.get(key(n.x, n.y)) || []).filter(([, e]) => e > n.at).map(([a]) => a)); if (s > late) { late = s; best = n; } }
    return go(best?.way);
  }
  if (Math.random() < rest) { b.wait = .25 + Math.random() * .3; return; } // acemi arada duraklar
  // Hedef: güç kutusu, kırılacak kutu yanı, rakibe yaklaşmak
  const spare = orbs.filter(o => o.by === p.n).length < p.maxOrbs, urge = .12 + (1 - Math.max(0, timeLeft) / WAR_TIME) * .5 + (p.maxOrbs + p.range - 3) * .05;
  let goal = here, top = -Infinity;
  for (const n of safe) {
    let v = -n.at * .7 + Math.random() * .4;
    if (items.has(key(n.x, n.y))) v += 6;
    if (spare) v += Math.min(3, DIRS.filter(([dx, dy]) => crystals.has(key(n.x + dx, n.y + dy))).length) * 1.1;
    if (others.length) v -= Math.min(...others.map(o => Math.abs(o.x - n.x) + Math.abs(o.y - n.y))) * urge;
    if (n === here && spare) v -= .6;
    for (const f of foes) if (!FOES[f.type].high) { const r = Math.abs(f.x - n.x) + Math.abs(f.y - n.y); if (r < 5) v -= (5 - r) * .55; if ((f.fx === n.x || f.fy === n.y) && r < 7) v -= .5; } // hayvanın yakınında ve hizasında durma
    if (v > top) { top = v; goal = n; }
  }
  if (goal.way) go(goal.way); else b.wait = .12;
}
function stepBot(p, dt) {
  const b = p.bot, near = Math.max(Math.abs(p.x - b.tx), Math.abs(p.y - b.ty));
  p.moving = false;
  if (duel.done > 0) return;
  if (!near) {
    b.fx = b.tx; b.fy = b.ty;
    if ((b.wait -= dt) > 0) return;
    think(p);
    if (b.tx === b.fx && b.ty === b.fy) { b.wait = Math.max(b.wait, .08); return; }
  } else if ((b.look -= dt) <= 0) { // yoldayken önü kapanır ya da ateş alacaksa geri döner
    b.look = .1;
    const D = dangers(p), way = 1 / p.speed, back = !orbAt(b.fx, b.fy) && calmAt(D, key(b.fx, b.fy), 0, way);
    if (orbAt(b.tx, b.ty) && near >= .75 || back && near > .4 && !calmAt(D, key(b.tx, b.ty), 0, way)) [b.tx, b.ty, b.fx, b.fy] = [b.fx, b.fy, b.tx, b.ty];
  }
  const d = p.speed * (swims() ? .9 : 1) * dt, dx = Math.sign(b.tx - p.x), dy = Math.sign(b.ty - p.y);
  if (dx || dy) { p.dx = dx; p.dy = dx ? 0 : dy; }
  p.x = toward(p.x, b.tx, d); p.y = toward(p.y, b.ty, d); p.moving = true;
}

/* ---------- Çizim ---------- */
function drawMen() {
  const t = view.t, me = player;
  for (const p of [...duel.men].sort((a, b) => a.y - b.y)) {
    if (p.out !== null) { // elenen: yükselip kaybolur
      const q = (clock - p.out) / 1.4; if (q > 1) continue;
      at(p.x, p.y - q * .8, g => { g.globalAlpha = 1 - q; g.translate(.5, .5); g.rotate(q * 1.4); g.translate(-.5, -.5); fighterMini(g, p.id, { dy: 1, t: clock }); });
      continue;
    }
    player = p;
    at(p.x, p.y, g => { g.strokeStyle = WAR_TINT[p.n]; g.lineWidth = .06; g.globalAlpha = .9; g.beginPath(); g.ellipse(.5, .9, .36, .12, 0, 0, 6.2832); g.stroke(); g.globalAlpha = 1; });
    at(p.x, p.y, drawPlayer);
    if (!p.n) { const y = Math.sin(clock * 5) * .05; at(p.x, p.y, g => { poly(g, [[.3, -.42 + y], [.7, -.42 + y], [.5, -.16 + y]], '#3b2450'); poly(g, [[.36, -.39 + y], [.64, -.39 + y], [.5, -.21 + y]], WAR_TINT[0]); }); }
  }
  player = me;
}
function warHud(x, y) { // solda savaşçılar: resmi, adı, kalan durumu
  const wide = Math.max(60, view.ox - x - 8), men = duel.men, gap = Math.max(25, Math.min(34, (view.h * .68 - 50 - y) / men.length)), s = gap - 3; // altında yön halkası var
  men.forEach((p, i) => {
    const top = y + i * gap;
    ctx.save(); ctx.globalAlpha = p.out === null ? 1 : .35;
    box(ctx, x, top, s, s, 7, WAR_TINT[p.n]); box(ctx, x + 2, top + 2, s - 4, s - 4, 5, '#2c2150');
    ctx.beginPath(); ctx.rect(x + 2, top + 2, s - 4, s - 4); ctx.clip(); ctx.translate(x + s * .5, top + s * 1.02); ctx.scale(s * 1.35, s * 1.35); ctx.translate(-.5, -.62); fighterMini(ctx, p.id, { dy: 1, t: 0 }); ctx.restore();
    ctx.globalAlpha = p.out === null ? 1 : .45;
    label(fighterName(p.id), x + s + 6, top + s * .43, 12, p.n ? '#f4ecff' : '#ffd98a', 'left', wide - s - 6);
    bombCount(p.bombs, x + s + 6, top + s * .76, 11, 'left', p.id);
    if (p.out !== null) line(ctx, [[x, top + s], [x + s, top]], '#ff5a4a', 3);
    ctx.globalAlpha = 1;
  });
  if (timeLeft <= 0 || duel.fast > 1) { ctx.globalAlpha = .75 + Math.sin(clock * 8) * .25; label(duel.level ? WAR().draw : timeLeft <= 0 ? WAR().rain : WAR().watch, view.ox + view.t * COLS / 2, view.oy + view.t * .7, Math.min(18, view.t * .55), '#ffd98a', 'center', view.t * 13); ctx.globalAlpha = 1; }
}

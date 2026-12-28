'use strict';

/* ---------- Ayarlar ---------- */
const COLS = 15, ROWS = 11, STEP = 1 / 120;
const FUSE = 2.2, FLAME = 0.45, LEVEL_TIME = 180, BEETLES = 4;
const MAP = [
  '###############',
  '#.............#',
  '#.#.##.#.##.#.#',
  '#.............#',
  '#.##.#...#.##.#',
  '#......#......#',
  '#.##.#...#.##.#',
  '#.............#',
  '#.#.##.#.##.#.#',
  '#.............#',
  '###############',
];
// Oyuncunun ilk topundan kaçabilmesi için boş kalan kareler
const START_FREE = ['1,1', '2,1', '1,2', '1,3', '2,3'];
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const ITEMS = ['orb', 'range', 'speed', 'shield', 'orb', 'range'];

/* ---------- Durum ---------- */
let mode = 'menu'; // menu | play | pause | won | over
let crystals, hidden, items, orbs, flames, beetles, sparks, exit, player;
let lives, score, timeLeft, clock = 0;
let best = 0;
try { best = Number(localStorage.getItem('fitil-best')) || 0; } catch { /* kayıt kapalı olabilir */ }

const key = (x, y) => x + ',' + y;
const isWall = (x, y) => MAP[y]?.[x] !== '.';
const orbAt = (x, y) => orbs.find(o => o.x === x && o.y === y);

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newGame() {
  crystals = new Set(); hidden = new Map(); items = new Map(); flames = new Map();
  orbs = []; beetles = []; sparks = [];
  lives = 3; score = 0; timeLeft = LEVEL_TIME; exit = null;

  const open = [];
  for (let y = 1; y < ROWS - 1; y++)
    for (let x = 1; x < COLS - 1; x++)
      if (!isWall(x, y) && !START_FREE.includes(key(x, y))) open.push([x, y]);
  shuffle(open);

  // Böcekler başlangıçtan uzakta doğar
  for (const [x, y] of open) {
    if (beetles.length === BEETLES) break;
    if (x + y > 9 && beetles.every(b => Math.abs(b.x - x) + Math.abs(b.y - y) > 3))
      beetles.push({ x, y, fx: x, fy: y, tx: x, ty: y, dx: 0, dy: 0 });
  }
  const free = open.filter(([x, y]) => beetles.every(b => Math.abs(b.x - x) + Math.abs(b.y - y) > 1));
  for (const [x, y] of free.slice(0, 36)) crystals.add(key(x, y));
  crystals.add('3,1');

  const spots = shuffle([...crystals]);
  // Kapı başlangıca çok yakın olmasın
  const door = spots.findIndex(k => { const [x, y] = k.split(',').map(Number); return x + y > 8; });
  hidden.set(spots.splice(door, 1)[0], 'exit');
  ITEMS.forEach((it, i) => hidden.set(spots[i], it));

  player = { x: 1, y: 1, dx: 0, dy: 1, moving: false, maxOrbs: 1, range: 2, speed: 3.4, shield: false, safe: 2 };
}

/* ---------- Ses: dosya yok, tarayıcıda üretilir ---------- */
let audio;
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio ||= new AC();
  if (audio.state !== 'running') audio.resume().catch(() => {});
}
function tone(from, to, dur, type = 'triangle', vol = 0.14, delay = 0) {
  if (!audio || audio.state !== 'running') return;
  const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + dur);
}
const sfx = {
  drop: () => tone(300, 190, 0.1),
  boom: () => { tone(150, 36, 0.4, 'sawtooth', 0.16); tone(720, 90, 0.18, 'triangle', 0.08); },
  item: () => { tone(520, 780, 0.12); tone(780, 1170, 0.16, 'triangle', 0.12, 0.09); },
  hit: () => tone(420, 70, 0.5, 'square', 0.08),
  door: () => { tone(330, 660, 0.3); tone(495, 990, 0.4, 'triangle', 0.1, 0.12); },
  win: () => [392, 494, 587, 784].forEach((f, i) => tone(f, f * 1.01, 0.28, 'triangle', 0.14, i * 0.13)),
};
const buzz = ms => { if (navigator.vibrate) navigator.vibrate(ms); };

/* ---------- Oyun mantığı ---------- */
function blockedForPlayer(x, y) {
  if (isWall(x, y) || crystals.has(key(x, y))) return true;
  const o = orbAt(x, y);
  return !!o && o.solid;
}

const toward = (v, target, d) => (Math.abs(target - v) <= d ? target : v + Math.sign(target - v) * d);

// a: gidilen eksen, b: diğer eksen. Karakter hep kare çizgilerinde kalır, köşelerde kayar.
function movePlayer(dx, dy, dist) {
  const p = player, a = dx ? 'x' : 'y', b = dx ? 'y' : 'x', s = dx || dy;
  const ca = Math.round(p[a]), cb = Math.round(p[b]);
  const blocked = (na, nb) => (dx ? blockedForPlayer(na, nb) : blockedForPlayer(nb, na));
  if (!blocked(ca + s, cb)) {
    const off = Math.abs(p[b] - cb);
    p[b] = toward(p[b], cb, dist);
    if (off < dist) p[a] += s * (dist - off);
  } else if ((ca - p[a]) * s > 0) {
    p[a] = toward(p[a], ca, dist);
  } else {
    const off = p[b] - cb, side = Math.sign(off);
    if (Math.abs(off) > 0.12 && !blocked(ca + s, cb + side) && !blocked(ca, cb + side)) p[b] += side * dist;
  }
}

function dropOrb() {
  if (mode !== 'play') return;
  const x = Math.round(player.x), y = Math.round(player.y);
  if (orbs.length >= player.maxOrbs || orbAt(x, y) || (exit && exit.x === x && exit.y === y)) return;
  orbs.push({ x, y, t: FUSE, solid: false });
  sfx.drop();
}

function burst(x, y, color, n) {
  for (let i = 0; i < n && sparks.length < 90; i++) {
    const a = Math.random() * 6.28, v = 1 + Math.random() * 3;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.5, color });
  }
}

function explode(orb) {
  const queue = [orb];
  orbs = orbs.filter(o => o !== orb);
  while (queue.length) {
    const o = queue.pop();
    flames.set(key(o.x, o.y), { x: o.x, y: o.y, t: FLAME });
    for (const [dx, dy] of DIRS) {
      for (let i = 1; i <= player.range; i++) {
        const x = o.x + dx * i, y = o.y + dy * i, k = key(x, y);
        if (isWall(x, y)) break;
        flames.set(k, { x, y, t: FLAME });
        const other = orbAt(x, y);
        if (other) { orbs = orbs.filter(q => q !== other); queue.push(other); break; }
        if (crystals.delete(k)) {
          score += 10;
          burst(x, y, '#ff8fcf', 6);
          const h = hidden.get(k);
          hidden.delete(k);
          if (h === 'exit') exit = { x, y };
          else if (h) items.set(k, { x, y, type: h });
          break;
        }
      }
    }
  }
  sfx.boom();
  buzz(35);
}

function takeItem(type) {
  if (type === 'orb') player.maxOrbs++;
  if (type === 'range') player.range++;
  if (type === 'speed') player.speed += 0.8;
  if (type === 'shield') player.shield = true;
  score += 50;
  sfx.item();
}

function hurt() {
  if (player.safe > 0) return;
  buzz(120);
  sfx.hit();
  burst(player.x, player.y, '#ffb84d', 16);
  if (player.shield) { player.shield = false; player.safe = 2; return; }
  loseLife();
}

function loseLife() {
  if (--lives <= 0) return finish('over');
  orbs = []; flames.clear();
  Object.assign(player, { x: 1, y: 1, dx: 0, dy: 1, safe: 3 });
}

function finish(result) {
  if (result === 'won') { score += Math.ceil(timeLeft) * 5; sfx.win(); }
  const record = score > best;
  if (record) {
    best = score;
    try { localStorage.setItem('fitil-best', String(best)); } catch { /* yok say */ }
  }
  setMode(result, record);
}

function stepBeetle(b, dt) {
  const free = (x, y) => !isWall(x, y) && !crystals.has(key(x, y)) && !orbAt(x, y);
  // Yoluna top konduysa geldiği kareye döner
  if ((b.tx !== b.fx || b.ty !== b.fy) && orbAt(b.tx, b.ty) && !orbAt(b.fx, b.fy)) {
    [b.tx, b.fx] = [b.fx, b.tx]; [b.ty, b.fy] = [b.fy, b.ty];
    b.dx = -b.dx; b.dy = -b.dy;
  }
  const d = 1.55 * dt;
  b.x = toward(b.x, b.tx, d); b.y = toward(b.y, b.ty, d);
  if (b.x !== b.tx || b.y !== b.ty) return;
  b.fx = b.tx; b.fy = b.ty;
  const ways = DIRS.filter(([dx, dy]) => free(b.fx + dx, b.fy + dy));
  if (!ways.length) return;
  const onward = ways.filter(([dx, dy]) => !(dx === -b.dx && dy === -b.dy));
  const straight = onward.find(([dx, dy]) => dx === b.dx && dy === b.dy);
  const pick = straight && Math.random() < 0.65 ? straight
    : (onward.length ? onward : ways)[Math.floor(Math.random() * (onward.length || ways.length))];
  [b.dx, b.dy] = pick;
  b.tx = b.fx + b.dx; b.ty = b.fy + b.dy;
}

function update(dt) {
  clock += dt;
  timeLeft -= dt;
  if (timeLeft <= 0) {
    timeLeft = LEVEL_TIME;
    sfx.hit();
    loseLife();
    if (mode !== 'play') return;
  }
  player.safe = Math.max(0, player.safe - dt);

  const [dx, dy] = direction();
  player.moving = !!(dx || dy);
  if (player.moving) {
    player.dx = dx; player.dy = dy;
    movePlayer(dx, dy, player.speed * dt);
  }

  for (const o of orbs) {
    if (!o.solid && Math.max(Math.abs(player.x - o.x), Math.abs(player.y - o.y)) >= 0.75) o.solid = true;
    o.t -= dt;
  }
  let due;
  while ((due = orbs.find(o => o.t <= 0))) explode(due);

  for (const [k, f] of flames) if ((f.t -= dt) <= 0) flames.delete(k);
  sparks = sparks.filter(s => { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; return s.t > 0; });

  const before = beetles.length;
  beetles = beetles.filter(b => {
    stepBeetle(b, dt);
    if (!flames.has(key(Math.round(b.x), Math.round(b.y)))) return true;
    score += 100;
    burst(b.x, b.y, '#5fe3d6', 12);
    return false;
  });
  if (before && !beetles.length) sfx.door();

  const pk = key(Math.round(player.x), Math.round(player.y));
  const it = items.get(pk);
  if (it) { items.delete(pk); takeItem(it.type); }
  if (exit && !beetles.length && Math.hypot(player.x - exit.x, player.y - exit.y) < 0.35) return finish('won');
  if (flames.has(pk) || beetles.some(b => Math.hypot(b.x - player.x, b.y - player.y) < 0.62)) hurt();
}

/* ---------- Girdi ---------- */
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const $ = id => document.getElementById(id);
const held = []; // basılı yön tuşları, en son basılan önce
const KEYS = {
  ArrowRight: 0, KeyD: 0, ArrowLeft: 1, KeyA: 1, ArrowDown: 2, KeyS: 2, ArrowUp: 3, KeyW: 3,
};
let stick = null, firePointer = null; // stick: {id, bx, by, x, y, dir}

const direction = () => (stick?.dir || (held.length ? DIRS[KEYS[held[0]]] : [0, 0]));

addEventListener('keydown', e => {
  if (e.code in KEYS) {
    e.preventDefault();
    if (!held.includes(e.code)) held.unshift(e.code);
  } else if (e.code === 'Space' && mode === 'play') {
    e.preventDefault();
    if (!e.repeat) dropOrb();
  } else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (mode === 'play') setMode('pause'); else if (mode === 'pause') setMode('play');
  }
});
addEventListener('keyup', e => { const i = held.indexOf(e.code); if (i >= 0) held.splice(i, 1); });

canvas.addEventListener('pointerdown', e => {
  unlockAudio();
  if (mode !== 'play') return;
  if (e.clientX < view.w / 2) {
    if (!stick) stick = { id: e.pointerId, bx: e.clientX, by: e.clientY, x: e.clientX, y: e.clientY, dir: null };
  } else {
    firePointer = e.pointerId;
    dropOrb();
  }
});
addEventListener('pointermove', e => {
  if (!stick || e.pointerId !== stick.id) return;
  stick.x = e.clientX; stick.y = e.clientY;
  let dx = stick.x - stick.bx, dy = stick.y - stick.by;
  const len = Math.hypot(dx, dy), max = 46;
  // Parmak uzaklaşırsa joystick tabanı peşinden gelir, yön değiştirmek kolay olur
  if (len > max) { stick.bx += dx * (1 - max / len); stick.by += dy * (1 - max / len); }
  if (len < 11) { stick.dir = null; return; }
  const horizontalNow = stick.dir ? stick.dir[0] !== 0 : Math.abs(dx) > Math.abs(dy);
  const bias = 1.2; // köşegende titremeyi önler
  const horizontal = horizontalNow ? Math.abs(dx) * bias > Math.abs(dy) : Math.abs(dx) > Math.abs(dy) * bias;
  stick.dir = horizontal ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
});
function release(e) {
  if (stick?.id === e.pointerId) stick = null;
  if (firePointer === e.pointerId) firePointer = null;
}
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
for (const t of ['touchstart', 'touchmove']) canvas.addEventListener(t, e => e.preventDefault(), { passive: false });
for (const t of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(t, e => e.preventDefault());

const portrait = matchMedia('(orientation: portrait)');
const autoPause = () => { held.length = 0; stick = null; firePointer = null; if (mode === 'play') setMode('pause'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
addEventListener('blur', autoPause);
portrait.addEventListener('change', e => { if (e.matches) autoPause(); });

/* ---------- Ekranlar ---------- */
const touch = matchMedia('(pointer: coarse)').matches;
const HOW = touch
  ? 'Sol yarıda parmağını sürükle: yürü. Sağ yarıya dokun: kor topu bırak.'
  : 'Ok tuşları veya WASD: yürü. Boşluk: kor topu bırak. P: duraklat.';

function setMode(m, record) {
  mode = m;
  if (m !== 'play') { stick = null; firePointer = null; held.length = 0; }
  $('screen').hidden = m === 'play';
  $('pause').hidden = m !== 'play';
  const result = `Skor: ${score}\n${record ? 'Yeni rekor!' : 'Rekor: ' + best}`;
  const [title, text, go] = {
    menu: ['Fitil', `Bölüm 1: Kristal Bahçe\nCam böceklerini temizle, kristallerin altındaki kapıyı bul.\n${HOW}`, 'Başla'],
    play: ['', '', ''],
    pause: ['Duraklatıldı', HOW, 'Devam et'],
    won: ['Bölüm tamam!', result, 'Tekrar oyna'],
    over: ['Fitil söndü', result, 'Tekrar dene'],
  }[m];
  $('title').textContent = title; $('text').textContent = text; $('go').textContent = go;
}
$('go').addEventListener('click', () => {
  unlockAudio();
  $('go').blur();
  if (mode !== 'pause') newGame();
  setMode('play');
});
$('pause').addEventListener('click', () => setMode('pause'));

/* ---------- Çizim ---------- */
const view = { w: 0, h: 0, t: 0, ox: 0, oy: 0, l: 0, r: 0, dpr: 1 };
let ground, crystalArt, glowArt;

function sheet(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * view.dpr); c.height = Math.ceil(h * view.dpr);
  const g = c.getContext('2d');
  g.scale(view.dpr, view.dpr);
  draw(g);
  return c;
}
function poly(g, pts, fill) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
function disc(g, x, y, rx, ry, fill) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); g.fillStyle = fill; g.fill();
}
function box(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath(); g.fillStyle = fill; g.fill();
}

function layout() {
  const s = getComputedStyle($('safe'));
  const l = parseFloat(s.paddingLeft) || 0, r = parseFloat(s.paddingRight) || 0, top = parseFloat(s.paddingTop) || 0;
  const w = innerWidth, h = innerHeight;
  Object.assign(view, { w, h, l, r, dpr: Math.min(devicePixelRatio || 1, 2) });
  // Yanlarda HUD ve parmaklar için yer kalır
  view.t = Math.max(12, Math.floor(Math.min((h - top) / ROWS, (w - 2 * Math.max(l, r) - 176) / COLS)));
  view.ox = Math.round((w - view.t * COLS) / 2);
  view.oy = Math.round(top + (h - top - view.t * ROWS) / 2);
  canvas.width = Math.round(w * view.dpr); canvas.height = Math.round(h * view.dpr);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  bakeArt();
}

function bakeArt() {
  const t = view.t;
  ground = sheet(t * COLS, t * ROWS, g => {
    g.scale(t, t);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      g.save(); g.translate(x, y);
      if (!isWall(x, y)) {
        g.fillStyle = (x + y) % 2 ? '#2b2057' : '#30245f'; g.fillRect(0, 0, 1.02, 1.02);
        poly(g, [[.5, .4], [.6, .5], [.5, .6], [.4, .5]], '#3b2d72');
      } else if (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) {
        g.fillStyle = '#17233f'; g.fillRect(0, 0, 1.02, 1.02);
        box(g, .06, .06, .88, .88, .2, '#22365a');
        disc(g, .5, .5, .09, .09, '#3c6f86');
      } else {
        // Altıgen bazalt sütun, üstünde parlayan rün
        g.fillStyle = '#2b2057'; g.fillRect(0, 0, 1.02, 1.02);
        poly(g, [[.25, .1], [.75, .1], [.98, .45], [.98, .62], [.75, .97], [.25, .97], [.02, .62], [.02, .45]], '#152844');
        poly(g, [[.25, .04], [.75, .04], [.98, .4], [.75, .76], [.25, .76], [.02, .4]], '#33608a');
        poly(g, [[.31, .13], [.69, .13], [.87, .4], [.69, .67], [.31, .67], [.13, .4]], '#29507a');
        poly(g, [[.5, .22], [.6, .4], [.5, .58], [.4, .4]], '#5fe3d6');
      }
      g.restore();
    }
  });
  crystalArt = sheet(t, t, g => {
    g.scale(t, t);
    disc(g, .5, .86, .42, .1, 'rgba(10,6,28,.5)');
    poly(g, [[.06, .84], [.1, .46], [.24, .3], [.38, .5], [.4, .88]], '#b0408f');
    poly(g, [[.24, .3], [.38, .5], [.4, .88], [.24, .86]], '#8a2c78');
    poly(g, [[.6, .88], [.62, .44], [.78, .24], [.94, .48], [.92, .84]], '#c74d9f');
    poly(g, [[.78, .24], [.94, .48], [.92, .84], [.77, .86]], '#8a2c78');
    poly(g, [[.28, .92], [.3, .3], [.5, .06], [.7, .32], [.7, .92]], '#f07fc4');
    poly(g, [[.5, .06], [.7, .32], [.7, .92], [.5, .92]], '#bd4b9b');
    poly(g, [[.36, .36], [.46, .22], [.44, .6], [.36, .7]], '#ffd0ec');
  });
  glowArt = sheet(t * 3, t * 3, g => {
    const r = g.createRadialGradient(1.5 * t, 1.5 * t, 0, 1.5 * t, 1.5 * t, 1.5 * t);
    r.addColorStop(0, 'rgba(255,196,96,.42)'); r.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = r; g.fillRect(0, 0, 3 * t, 3 * t);
  });
}

// Çizim fonksiyonlarında (0,0) karenin sol üstü, 1 birim bir kare
function at(x, y, draw) {
  ctx.save();
  ctx.translate(view.ox + x * view.t, view.oy + y * view.t);
  ctx.scale(view.t, view.t);
  draw(ctx);
  ctx.restore();
}

function drawItem(g, type) {
  const bob = Math.sin(clock * 4) * .03;
  g.translate(0, bob);
  disc(g, .5, .5, .37, .37, '#f4ecff');
  disc(g, .5, .5, .31, .31, { orb: '#d9632a', range: '#c23a7e', speed: '#1f8f86', shield: '#4a5fd0' }[type]);
  if (type === 'orb') {
    disc(g, .5, .5, .13, .13, '#ffd98a');
    g.fillStyle = '#fff'; g.fillRect(.63, .3, .05, .17); g.fillRect(.57, .36, .17, .05);
  } else if (type === 'range') {
    g.fillStyle = '#fff'; g.fillRect(.28, .46, .44, .08); g.fillRect(.46, .28, .08, .44);
  } else if (type === 'speed') {
    poly(g, [[.32, .34], [.5, .5], [.32, .66]], '#fff'); poly(g, [[.52, .34], [.7, .5], [.52, .66]], '#fff');
  } else {
    poly(g, [[.5, .28], [.68, .36], [.65, .57], [.5, .72], [.35, .57], [.32, .36]], '#fff');
  }
}

function drawExit(g) {
  const openNow = !beetles.length;
  disc(g, .5, .5, .45, .45, '#0d0920');
  g.lineWidth = .08; g.lineCap = 'round';
  g.strokeStyle = openNow ? '#5fe3d6' : '#6a5a94';
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + (openNow ? clock * 2.5 : 0);
    g.beginPath(); g.arc(.5, .5, .38, a, a + 1.3); g.stroke();
    g.beginPath(); g.arc(.5, .5, .2, -a, -a + 1.3); g.stroke();
  }
}

function drawOrb(g, o) {
  const s = 1 + Math.sin((FUSE - o.t) * 9) * .07;
  disc(g, .5, .85, .27, .07, 'rgba(10,6,28,.5)');
  disc(g, .5, .5, .33 * s, .33 * s, '#a83a12');
  disc(g, .5, .5, .27 * s, .27 * s, '#f5872b');
  disc(g, .45, .44, .13 * s, .13 * s, '#ffe3a0');
  // Kalan süreyi gösteren halka
  g.strokeStyle = '#5fe3d6'; g.lineWidth = .06;
  g.beginPath(); g.arc(.5, .5, .42, -1.571, -1.571 + 6.2832 * Math.max(0, o.t / FUSE)); g.stroke();
}

function drawFlame(g, f) {
  const p = f.t / FLAME, s = .5 * Math.min(1, p * 1.8);
  g.globalAlpha = Math.min(1, p * 2);
  g.fillStyle = '#e4572e'; g.fillRect(.5 - s, .5 - s, 2 * s, 2 * s);
  poly(g, [[.5, .5 - s], [.5 + s, .5], [.5, .5 + s], [.5 - s, .5]], '#ffb84d');
  disc(g, .5, .5, s * .5, s * .5, '#fff3cf');
}

function drawBeetle(g, b) {
  const w = Math.sin(clock * 14) * .04;
  disc(g, .5, .84, .3, .07, 'rgba(10,6,28,.45)');
  g.strokeStyle = '#1d7f86'; g.lineWidth = .06; g.lineCap = 'round';
  g.beginPath();
  for (const [i, y] of [.42, .56, .7].entries()) {
    const k = i % 2 ? w : -w;
    g.moveTo(.3, y); g.lineTo(.1, y + .05 + k); g.moveTo(.7, y); g.lineTo(.9, y + .05 - k);
  }
  g.moveTo(.42, .26); g.lineTo(.32, .1); g.moveTo(.58, .26); g.lineTo(.68, .1);
  g.stroke();
  disc(g, .5, .32, .19, .15, '#1d7f86');
  disc(g, .5, .57, .3, .28, '#3cc4bd');
  disc(g, .41, .5, .1, .14, '#b9fff5');
  g.beginPath(); g.moveTo(.5, .3); g.lineTo(.5, .84); g.lineWidth = .035; g.stroke();
  disc(g, .43 + b.dx * .03, .3 + b.dy * .02, .045, .05, '#fff27a');
  disc(g, .57 + b.dx * .03, .3 + b.dy * .02, .045, .05, '#fff27a');
}

function drawPlayer(g) {
  const p = player, step = p.moving ? Math.sin(clock * 16) * .06 : 0;
  if (p.safe > 0 && Math.floor(clock * 10) % 2) g.globalAlpha = .4;
  disc(g, .5, .92, .26, .06, 'rgba(10,6,28,.5)');
  box(g, .31, .8 + Math.min(0, step), .14, .12, .04, '#5b3a22');
  box(g, .55, .8 - Math.max(0, step), .14, .12, .04, '#5b3a22');
  box(g, .31, .6, .38, .24, .08, '#b0683a');           // bakır gövde
  box(g, .44, .67, .12, .1, .03, '#5fe3d6');
  g.strokeStyle = '#d99a5b'; g.lineWidth = .05;          // fener sapı
  g.beginPath(); g.arc(.5, .1, .1, Math.PI, 0); g.stroke();
  box(g, .27, .09, .46, .09, .03, '#7a4a2a');
  box(g, .24, .17, .52, .41, .1, '#ffc65c');           // fener camı
  box(g, .3, .22, .4, .31, .08, '#ffeab0');
  box(g, .22, .55, .56, .07, .03, '#7a4a2a');
  if (p.dy !== -1) {
    disc(g, .42 + p.dx * .08, .37, .035, .065, '#3a1d0c');
    disc(g, .58 + p.dx * .08, .37, .035, .065, '#3a1d0c');
  }
  if (p.shield) {
    g.strokeStyle = '#9db0ff'; g.lineWidth = .05;
    g.beginPath(); g.arc(.5, .5, .52, 0, 6.2832); g.stroke();
  }
}

function label(text, x, y, size, color, align) {
  ctx.font = `700 ${size}px ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function drawHud() {
  const lx = Math.max(12, view.l + 4), rx = view.w - Math.max(12, view.r), y = Math.max(28, view.oy + 28);
  for (let i = 0; i < lives; i++) {
    box(ctx, lx + i * 20, y - 14, 14, 16, 4, '#ffc65c');
    box(ctx, lx + i * 20 - 1, y + 2, 16, 3, 1, '#b0683a');
  }
  label(String(score), lx, y + 32, 20, '#f4ecff', 'left');
  label('skor', lx, y + 47, 12, '#b9a9e0', 'left');
  const s = Math.max(0, Math.ceil(timeLeft));
  label(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, rx, y + 52, 20, s <= 30 ? '#ff8a7a' : '#f4ecff', 'right');
  label(beetles.length ? `${beetles.length} böcek` : 'Kapıya git', rx, y + 69, 12, beetles.length ? '#b9a9e0' : '#5fe3d6', 'right');
}

function drawControls() {
  if (!touch) return;
  const bx = stick ? stick.bx : Math.max(view.l + 52, 76), by = stick ? stick.by : view.h * .68;
  ctx.globalAlpha = stick ? .55 : .3;
  ctx.lineWidth = 3; ctx.strokeStyle = '#f4ecff';
  ctx.beginPath(); ctx.arc(bx, by, 46, 0, 6.2832); ctx.stroke();
  const d = stick?.dir || [0, 0];
  disc(ctx, bx + d[0] * 26, by + d[1] * 26, 20, 20, '#f4ecff');
  const fx = view.w - Math.max(view.r + 50, 72), fy = view.h * .68;
  ctx.globalAlpha = firePointer !== null ? .95 : .6;
  disc(ctx, fx, fy, 42, 42, '#a83a12'); disc(ctx, fx, fy, 33, 33, '#f5872b'); disc(ctx, fx - 8, fy - 9, 12, 12, '#ffe3a0');
  ctx.globalAlpha = 1;
}

function render() {
  const { t, ox, oy } = view;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = '#120d26'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.drawImage(ground, ox, oy, t * COLS, t * ROWS);
  if (exit) at(exit.x, exit.y, drawExit);
  for (const i of items.values()) at(i.x, i.y, g => drawItem(g, i.type));
  for (const k of crystals) {
    const [x, y] = k.split(',');
    ctx.drawImage(crystalArt, ox + x * t, oy + y * t, t, t);
  }
  for (const o of orbs) at(o.x, o.y, g => drawOrb(g, o));
  for (const f of flames.values()) at(f.x, f.y, g => drawFlame(g, f));
  for (const b of beetles) at(b.x, b.y, g => drawBeetle(g, b));
  ctx.drawImage(glowArt, ox + (player.x - 1) * t, oy + (player.y - 1.1) * t, 3 * t, 3 * t);
  at(player.x, player.y, drawPlayer);
  for (const s of sparks) {
    ctx.globalAlpha = s.t * 2; ctx.fillStyle = s.color;
    ctx.fillRect(ox + (s.x + .46) * t, oy + (s.y + .46) * t, t * .1, t * .1);
  }
  ctx.globalAlpha = 1;
  if (mode !== 'menu') drawHud();
  if (mode === 'play') drawControls();
}

/* ---------- Döngü ---------- */
let last = 0, acc = 0;
function frame(now) {
  // Sabit adım: oyun 60 ve 120 Hz ekranda aynı hızda akar
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  while (acc >= STEP) { if (mode === 'play') update(STEP); acc -= STEP; }
  render();
  requestAnimationFrame(frame);
}

addEventListener('resize', layout);
// iOS dönüşten hemen sonra eski ölçüyü verebiliyor
addEventListener('orientationchange', () => { setTimeout(layout, 150); setTimeout(layout, 600); });

newGame();
layout();
setMode('menu');
requestAnimationFrame(t => { last = t; frame(t); });

if ('serviceWorker' in navigator && location.protocol === 'https:')
  navigator.serviceWorker.register('sw.js').catch(() => {});

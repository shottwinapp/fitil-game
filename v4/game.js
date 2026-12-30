'use strict';

/* ---------- Ayarlar ---------- */
const COLS = 15, ROWS = 11, STEP = 1 / 120;
const FUSE = 2.2, FLAME = 0.45;
const LEVELS = [
  { // Yılanlarla dans
    time: 200, crystals: 32, land: 'meadow',
    foes: ['snake', 'snake', 'snake', 'cobra'],
    items: ['orb', 'range', 'speed', 'shield', 'orb', 'range', 'life'],
    map: [
      '###############',
      '#.............#',
      '#.#.##.#.#..#.#',
      '#.............#',
      '#.##..#..#.#..#',
      '#....#.....#..#',
      '#..#..#..#..#.#',
      '#.............#',
      '#.#.##.#..#.#.#',
      '#.............#',
      '###############',
    ],
  },
  { // Kartallar yüksekten uçar
    time: 220, crystals: 32, land: 'crag',
    foes: ['eagle', 'eagle', 'eagle', 'eagle', 'gold'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    map: [
      '###############',
      '#.............#',
      '#.##.#...#.##.#',
      '#......#......#',
      '#.#.#.....#.#.#',
      '#...#.#.#.#...#',
      '#.#.#.....#.#.#',
      '#......#......#',
      '#.##.#...#.##.#',
      '#.............#',
      '###############',
    ],
  },
  { // Büyük balık küçük balığı yutar. sand: balıkların çıkamadığı kumlar
    time: 240, crystals: 30, land: 'lake', sand: ['1,1', '2,1', '1,2', '1,3', '7,6', '13,1', '12,9', '13,9', '1,9'],
    foes: ['big', 'piranha', 'piranha', 'piranha', 'piranha', 'piranha'], more: ['piranha'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    map: [
      '###############',
      '#.............#',
      '#.#..#.#.#..#.#',
      '#......#......#',
      '#.##.......##.#',
      '#....#.#.#....#',
      '#.#.........#.#',
      '#...#..#..#...#',
      '#.#...#.#...#.#',
      '#.............#',
      '###############',
    ],
  },
  { // Köprüyü geçene kadar ayıya dayı de
    time: 240, crystals: 34, land: 'bridge', bears: true,
    foes: ['bear', 'cub', 'cub', 'cub', 'cub'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    map: [
      '###############',
      '#.............#',
      '#.#.#.#.#.#.#.#',
      '#...#.....#...#',
      '#.#...#.#...#.#',
      '#...#.....#...#',
      '#.#...#.#...#.#',
      '#...#.....#...#',
      '#.#.#.#.#.#.#.#',
      '#.............#',
      '###############',
    ],
  },
  { // Ormanın kralı. grass: Emrah'ı aslanlardan saklayan yüksek otlar
    time: 240, crystals: 34, land: 'forest', grass: ['3,3', '7,3', '11,3', '1,5', '5,5', '9,5', '13,5', '3,7', '7,7', '11,7', '7,9', '13,9'],
    foes: ['king', 'lioness', 'lioness', 'lioness', 'lioness'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    map: [
      '###############',
      '#.............#',
      '#.#.##.#.##.#.#',
      '#.............#',
      '#.#.#.....#.#.#',
      '#...#.#.#.#...#',
      '#.#.#.....#.#.#',
      '#.............#',
      '#.#.##.#.##.#.#',
      '#.............#',
      '###############',
    ],
  },
  { // Kurtlar sofrası. meat: kovalayan kurtları oyalayan et tabakları
    time: 240, crystals: 34, land: 'yard', meat: ['7,3', '3,5', '11,5', '7,7', '10,1', '4,9'],
    foes: ['alpha', 'wolf', 'wolf', 'wolf', 'wolf', 'wolf'], more: ['wolf'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    map: [
      '###############',
      '#.............#',
      '#.##.#.#.#.##.#',
      '#.............#',
      '#.#.##...##.#.#',
      '#.#....#....#.#',
      '#.#.##...##.#.#',
      '#.............#',
      '#.##.#.#.#.##.#',
      '#.............#',
      '###############',
    ],
  },
  { // Muhafız alayı
    time: 250, crystals: 32, land: 'guards',
    foes: ['captain', 'guard', 'guard', 'guard', 'guard', 'guard', 'guard'], more: ['guard'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    map: [
      '###############',
      '#.............#',
      '#..#.##.##.#..#',
      '#.............#',
      '#.#.#.#.#.#.#.#',
      '#......#......#',
      '#.#.#.#.#.#.#.#',
      '#.............#',
      '#..#.##.##.#..#',
      '#.............#',
      '###############',
    ],
  },
  { // Rodos şövalyeleri
    time: 260, crystals: 30, land: 'knights',
    foes: ['master', 'knight', 'knight', 'knight', 'knight'], more: ['knight', 'knight'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    map: [
      '###############',
      '#.............#',
      '#.###.#.#.###.#',
      '#.............#',
      '#.#.#.###.#.#.#',
      '#.#.........#.#',
      '#.#.#.###.#.#.#',
      '#.............#',
      '#.###.#.#.###.#',
      '#.............#',
      '###############',
    ],
  },
  { // Ateş bacayı sardı
    time: 260, crystals: 28, land: 'forge',
    foes: ['mother', 'whelp', 'whelp', 'whelp', 'whelp'],
    items: ['orb', 'range', 'speed', 'shield', 'life'],
    vents: [[5, 3], [9, 3], [3, 5], [11, 5], [5, 7], [9, 7], [7, 9], [7, 1]],
    map: [
      '###############',
      '#.............#',
      '#.#.#.###.#.#.#',
      '#.............#',
      '#.##..#.#..##.#',
      '#.............#',
      '#.##..#.#..##.#',
      '#.............#',
      '#.#.#.###.#.#.#',
      '#.............#',
      '###############',
    ],
  },
  { // Son nefes
    time: 300, crystals: 24, land: 'roof',
    foes: ['father', 'whelp', 'whelp', 'whelp', 'whelp'], more: ['whelp'],
    items: ['orb', 'range', 'speed', 'shield', 'life', 'life'],
    map: [
      '###############',
      '#.............#',
      '#..#...#...#..#',
      '#.............#',
      '#.#..#...#..#.#',
      '#......#......#',
      '#.#..#...#..#.#',
      '#.............#',
      '#..#...#...#..#',
      '#.............#',
      '###############',
    ],
  },
  ARENA_LEVEL,
];
const FOES = {
  // hiss: atılmadan önceki uyarı süresi, dash: en çok kaç kare atılır, rest: sonra ne kadar sakin gezer, sees: görüş uzaklığı
  snake: { speed: 1.05, lunge: 3.9, hiss: .95, dash: 4, rest: 2.6, sees: 6, hp: 1, score: 100, hits: snakeHits, draw: (g, b) => drawSnake(g, b) },
  cobra: { speed: 1.6, lunge: 4.8, hiss: .75, dash: 6, rest: 2, sees: 8, hp: 1, score: 200, hits: snakeHits, draw: (g, b) => drawSnake(g, b, true) },
  // hiss: ağzını açtığı uyarı süresi, leap: en çok kaç kare atılır, smell: yüzen Emrah'a yönelme olasılığı
  piranha: { speed: 1.8, lunge: 4.6, hiss: .65, leap: 6, rest: 1.6, sees: 7, smell: .35, hp: 1, score: 200, fish: true, hits: fishHits, draw: drawPiranha },
  big: { speed: 1.4, lunge: 4.2, hiss: .9, leap: 8, rest: 2, sees: 9, smell: .35, hp: 2, score: 600, fish: true, hits: fishHits, draw: drawBig },
  bear: { speed: 1.1, lunge: 2.5, hiss: 1, hp: 3, score: 800, bear: true, hits: bearHits, draw: drawBear }, // yanında top patlayınca kızar, kovalar
  cub: { speed: 1.6, lunge: 4.2, hiss: .65, leap: 6, rest: 1.8, sees: 7, hp: 1, score: 250, bear: true, hits: cubHits, draw: drawCub },
  // king: kükreyince (hiss) sürü Emrah'ın son görüldüğü yere koşar (hunt hızı); calm: iki kükreme arası. lioness: siner, atlar
  king: { speed: 1.15, hunt: 1.7, hiss: 1.2, calm: 11, sees: 8, hp: 3, score: 900, reach: .66, pride: true, king: true, draw: drawKing },
  lioness: { speed: 1.6, lunge: 4.3, hunt: 2.3, hiss: .75, leap: 5, rest: 2.4, sees: 5, calm: 0, hp: 1, score: 300, reach: .56, pride: true, draw: drawLioness },
  // alpha uluyunca (howl) sürü durur, sonra chase saniye kovalar; meal: et yediği süre
  alpha: { speed: 1.2, hunt: 2.2, chase: 5, meal: 3.2, calm: 11, sees: 9, hp: 2, score: 700, reach: .62, alpha: true, step: stepWolf, draw: drawWolf },
  wolf: { speed: 1.6, hunt: 2.6, chase: 5, meal: 3.6, hiss: .5, hp: 1, score: 300, reach: .56, step: stepWolf, draw: drawWolf },
  // warn: çığlıktan dalışa kadar süre, down: yerde kaldığı süre, calm: iki dalış arası
  eagle: { speed: 1.5, warn: 1.15, down: 4.6, calm: 4, sees: 6, hp: 1, score: 150, reach: .58, high: true, draw: eagleUnder, over: eagleOver },
  gold: { speed: 2.1, warn: .85, down: 3.8, calm: 3, sees: 7, hp: 1, score: 300, reach: .58, high: true, draw: eagleUnder, over: eagleOver },
  // hiss: düdükten koşmaya kadar süre, sees: fener ışığının uzunluğu; captain yakınındakileri de çağırır
  captain: { speed: 1.7, hunt: 3.4, hiss: .55, sees: 6, hp: 2, score: 800, reach: .6, captain: true, step: stepGuard, draw: drawGuard },
  guard: { speed: 1.9, hunt: 3.5, hiss: .55, sees: 5, hp: 1, score: 350, reach: .56, step: stepGuard, draw: drawGuard },
  // hiss: mızrağını indirdiği süre, lunge: hücum hızı, stun: çarpınca sersemlediği süre; armor: kalkan önden gelen ateşi keser
  master: { seek: .5, speed: 1.55, lunge: 5.6, hiss: .7, stun: 2, rest: 1.4, sees: 9, hp: 3, score: 1000, reach: .62, hits: knightHits, armor: shielded, fall: knightFall, step: stepKnight, draw: drawKnight },
  knight: { seek: .45, speed: 1.6, lunge: 4.9, hiss: .8, stun: 2.3, rest: 1.8, sees: 8, hp: 1, score: 400, reach: .56, hits: knightHits, armor: shielded, fall: knightFall, step: stepKnight, draw: drawKnight },
  // hiss: nefes aldığı süre, reachFire: ateşinin uzunluğu, calm: annenin iki kükremesi arası
  mother: { seek: .3, speed: 1.05, hiss: 1.05, rest: 3, sees: 8, reachFire: 5, calm: 11, hp: 3, score: 1200, reach: .62, flies: true, tone: 'rose', size: 1.9, fall: calmFire, step: stepMother, draw: drawDrake },
  whelp: { seek: .1, speed: 1.5, hiss: .85, rest: 2.4, sees: 6, reachFire: 3, hp: 1, score: 450, reach: .54, tone: 'ember', size: 1.05, fall: calmFire, step: stepWhelp, draw: drawDrake },
  father: { seek: .8, speed: 1.8, hiss: .9, rest: .8, tired: 2.3, hp: 6, score: 5000, reach: .8, flies: true, boss: true, tone: 'jade', size: 2.7, hits: fatherHits, armor: b => b.up > 0, fall: calmFire, step: stepFather, draw: drawDrake },
};
const VENT_CYCLE = 5, VENT_WARN = 1.1, VENT_FIRE = .8; // baca: uyarı, sonra alev
const SPORE_WARN = 1.3, SPORE_LIVE = .6;             // ejderhanın ateş yağmuru
const START_KIT = { maxOrbs: 1, range: 2, speed: 3.4, shield: false };
// Oyuncunun ilk topundan kaçabilmesi için boş kalan kareler
const START_FREE = ['1,1', '2,1', '1,2', '1,3', '2,3'];
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Zor seviye: yukarıdaki sayılar Normal'dir, Zor'da bunlar geçerli olur; more de o bölüme eklenen düşman
const HARD = {
  snake: { speed: .89, lunge: 3.49, hiss: 1.15, rest: 3.6, sees: 4.5 },
  cobra: { speed: 1.35, lunge: 4.3, hiss: .85, rest: 2.8, sees: 6.5 },
  piranha: { speed: 2.55, lunge: 5.61, hiss: .55, rest: .8, sees: 10, smell: .9 },
  big: { speed: 1.86, lunge: 5.12, hiss: .65, rest: .9, sees: 11.2, smell: .9 },
  bear: { seek: .09, speed: 1.17, lunge: 2.6, hiss: .95 },
  cub: { seek: .09, speed: 1.7, lunge: 4.37, hiss: .62, rest: 1.64, sees: 7.4 },
  king: { seek: .12, speed: 1.24, hunt: 1.79, hiss: 1.12, calm: 9.66, sees: 8.54 },
  lioness: { seek: .05, speed: 1.73, lunge: 4.53, hunt: 2.42, hiss: .7, rest: 2.3, sees: 5.2 },
  alpha: { seek: .21, speed: 1.37, hunt: 2.41, sees: 9.94 },
  wolf: { seek: .21, speed: 1.83, hunt: 2.84 },
  eagle: { speed: 1.62, warn: 1, calm: 3.4, sees: 6.54 },
  gold: { speed: 2.27, warn: .76, calm: 2.6, sees: 7.54 },
  captain: { seek: .35, speed: 2.05, hunt: 3.7, sees: 7 },
  guard: { seek: .35, speed: 2.3, hunt: 3.7, sees: 6 },
  master: { seek: .88, speed: 1.95, lunge: 6.55, hiss: .55, rest: .86, sees: 11 },
  knight: { seek: .9, speed: 1.95, lunge: 5.73, hiss: .62, rest: .8, sees: 9.7 },
  mother: { seek: .51, speed: 1.28, hiss: .93, rest: 2.1, sees: 8.94, calm: 8.67 },
  whelp: { seek: .31, speed: 1.71, hiss: .75, rest: 1.7, sees: 6.94 },
  father: { seek: .9, speed: 2.29, hiss: .7, rest: .48 },
};
const MILD = Object.fromEntries(Object.entries(HARD).map(([t, v]) => [t, Object.fromEntries(Object.keys(v).map(k => [k, FOES[t][k] ?? 0]))]));
const LAKE_SAND = LEVELS[2].sand, HARD_SCORE = 1.5;
let tough = true; // bu bölüm Zor sayılarla mı oynanıyor; en zor oyun hep öyle
function setHard(n) {
  tough = !duel && (conf.hard || n === ARENA); // savaşta hayvanlar hep Normal; seçilen seviye her bölüm başında ve kayıttan dönünce uygulanır
  for (const t in HARD) Object.assign(FOES[t], (tough ? HARD : MILD)[t]);
  if (duel) tame(); else if (n === ARENA) fierce();
  LEVELS[2].sand = tough ? LAKE_SAND.filter(k => k !== '12,9' && k !== '1,9') : LAKE_SAND;
}
const earn = n => { if (duel) return; score += Math.round(n * (tough ? HARD_SCORE : 1)); };

/* ---------- Durum ---------- */
let mode = 'menu'; // menu | play | pause | scene | won | over
let crystals, hidden, items, orbs, flames, foes, sparks, spores, exit, player;
let floor = 0, level = LEVELS[0], banner = 0;
let kit = { ...START_KIT }, floorScore = 0; // kata girerken sahip olunanlar
let lives, score, timeLeft, clock = 0;
let easy = false; // bu oyunun bir kısmı bile Normal'de oynandıysa skor tablosunda Normal yazar
const key = (x, y) => x + ',' + y;
const isWall = (x, y) => level.map[y]?.[x] !== '.';

/* ---------- Kayıt: {floor, kit, score} kat başı; run varsa oyunun tam kaldığı an ---------- */
let saved = store.get('save');
if (!(saved && LEVELS[saved.floor] && saved.kit?.maxOrbs)) saved = null;
let testing = false; // GEÇİCİ: bölüm seç (test) ile oynanırken kayıt ve rekorlar değişmez
const inArena = () => floor === ARENA; // tek bölümlük oyun asıl oyunun kaydına dokunmaz
function save(v) { if (inArena() || duel) return; saved = v && { via: trip.via, easy, fails, ...v }; if (!testing) store.set('save', saved); }
function saveRun() {
  if (mode !== 'play' && mode !== 'pause' || scene || lives < 1) return;
  save({ floor, kit, score: floorScore, run: { map: level.map.join(''), crystals: [...crystals], hidden: [...hidden], items: [...items], orbs, foes, exit, player, lives, score, timeLeft } });
}
function loadGame() {
  unlockAudio();
  const { run } = saved;
  trip.via = saved.via || 4;
  fails = saved.fails || NO_FAILS;
  easy = !conf.hard || (saved.easy ?? true); // eski sürümün kayıtları Normal'di
  begin(saved.floor, { ...saved.kit }, saved.score);
  if (saved.pick) return showMap(2); // nehir kıyısında kalmıştı
  if (!run) { // bölüme başlamadan çıkmıştı: yürüyüş ve film yeniden açılır
    const n = saved.floor + 1;
    if (n === 1 && !told) return tellStory();
    return showMap(n === 3 || n === 4 ? FORK : n === 5 ? trip.via : n - 1, n);
  }
  // Bölüm o günden beri değiştiyse yarım kalan oyun değil, bölümün başı açılır
  if (run?.lives > 0 && run.player && (run.map ? run.map === level.map.join('') : !level.land)) {
    const v = structuredClone(run);
    ({ orbs, foes, exit, player, lives, score, timeLeft } = v);
    crystals = new Set(v.crystals); hidden = new Map(v.hidden); items = new Map(v.items);
    player.safe = Math.max(2, player.safe);
  }
  setMode('play');
}
const orbAt = (x, y) => orbs.find(o => o.x === x && o.y === y);

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const newFoe = (type, x, y) => ({ type, x, y, fx: x, fy: y, tx: x, ty: y, dx: 0, dy: 0, hp: FOES[type].hp, safe: 0, cast: 5, skin: foes.length, hue: foes.length * 1.7, den: !!level.at && type === 'father' });
function startFloor(n) {
  setHard(n);
  floor = n; level = LEVELS[n];
  crystals = new Set(); hidden = new Map(); items = new Map(); flames = new Map();
  orbs = []; foes = []; sparks = []; spores = [];
  lives = 3; score = floorScore; timeLeft = level.time; exit = null; banner = 2.2;

  const vents = (level.vents || []).map(v => key(...v)), open = [];
  for (let y = 1; y < ROWS - 1; y++)
    for (let x = 1; x < COLS - 1; x++)
      if (!isWall(x, y) && !(duel ? WAR_FREE : START_FREE).includes(key(x, y)) && !level.grass?.includes(key(x, y)) && !level.meat?.includes(key(x, y)) && !vents.includes(key(x, y))) open.push([x, y]);
  shuffle(open);

  // Düşmanlar başlangıçtan uzakta doğar
  if (duel) warFoes(open);
  else if (level.at) for (const [type, [x, y]] of Object.entries(level.at)) foes.push(newFoe(type, x, y));
  else for (const type of tough ? [...level.foes, ...level.more || []] : level.foes) {
    const place = gap => open.find(([x, y]) => x + y > 9 && !isSand(x, y) && foes.every(b => Math.abs(b.x - x) + Math.abs(b.y - y) > gap)), spot = place(3) || place(1);
    if (!spot) continue;
    const [x, y] = spot;
    foes.push(newFoe(type, x, y));
  }
  const free = open.filter(([x, y]) => !(inArena() && POND(x, y)) && foes.every(b => Math.abs(b.x - x) + Math.abs(b.y - y) > 1));
  for (const [x, y] of free.slice(0, level.crystals)) crystals.add(key(x, y));
  if (!duel) crystals.add('3,1');

  const spots = shuffle([...crystals]);
  // Kapı başlangıca çok yakın olmasın
  const door = spots.findIndex(k => { const [x, y] = k.split(',').map(Number); return x + y > 8; });
  if (!duel) hidden.set(spots.splice(door, 1)[0], 'exit');
  (duel ? WAR_ITEMS : level.items).forEach((it, i) => hidden.set(spots[i], it));

  player = duel ? duel.men[0] : { x: 1, y: 1, dx: 0, dy: 1, moving: false, slide: 0, safe: 2, ...kit };
  LANDS[level.land].reset?.();
  if (view.t) bakeArt();
}

/* ---------- Ses efektleri ---------- */
function tone(from, to, dur, type = 'triangle', vol = 0.14, delay = 0) {
  if (!conf.sound || !audio || audio.state !== 'running') return;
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
  sting: () => tone(900, 240, 0.25, 'square', 0.07),
  hit: () => tone(420, 70, 0.5, 'square', 0.08),
  door: () => { tone(330, 660, 0.3); tone(495, 990, 0.4, 'triangle', 0.1, 0.12); },
};
const buzz = ms => { if (navigator.vibrate) navigator.vibrate(ms); };

/* ---------- Oyun mantığı ---------- */
function blockedForPlayer(x, y) {
  if (isWall(x, y) || crystals.has(key(x, y))) return true;
  const o = orbAt(x, y);
  return !!o && (duel ? Math.max(Math.abs(player.x - x), Math.abs(player.y - y)) >= .75 : o.solid); // savaşta herkes yalnızca üstünde durduğu bombadan çıkabilir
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
  if (mode !== 'play' && mode !== 'demo') return;
  const x = Math.round(player.x), y = Math.round(player.y);
  if (player.out || (duel ? orbs.filter(o => o.by === player.n).length : orbs.length) >= player.maxOrbs || orbAt(x, y) || (exit && exit.x === x && exit.y === y)) return;
  orbs.push({ x, y, t: FUSE, solid: false, ...(duel && { by: player.n, seen: duel.men.map(() => (conf.hard ? .1 : .3) + Math.random() * (conf.hard ? .35 : .8)) }) }); // seen: rakibin bombayı fark etme süresi
  sfx.drop();
}

function burst(x, y, color, n) {
  for (let i = 0; i < n && sparks.length < 90; i++) {
    const a = Math.random() * 6.28, v = 1 + Math.random() * 3;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.5, color });
  }
}

function explode(orb) {
  const queue = [orb], me = player;
  orbs = orbs.filter(o => o !== orb);
  while (queue.length) {
    const o = queue.pop();
    if (duel) player = duel.men[o.by]; // kutu ve hayvan bombanın sahibine yazılır
    player.bombs = (player.bombs || 0) + 1; // bu bölümde patlattığı bomba, ekranda yazar
    flames.set(key(o.x, o.y), { x: o.x, y: o.y, t: FLAME, by: o.by });
    if (level.bears) provoke(o.x, o.y);
    for (const [dx, dy] of DIRS) {
      for (let i = 1; i <= player.range; i++) {
        const x = o.x + dx * i, y = o.y + dy * i, k = key(x, y);
        if (isWall(x, y)) break;
        flames.set(k, { x, y, t: FLAME, dx, dy, by: o.by });
        const other = orbAt(x, y);
        if (other) { orbs = orbs.filter(q => q !== other); queue.push(other); break; }
        if (crystals.delete(k)) {
          earn(10); if (duel) player.boxes++;
          burst(x, y, LANDS[level.land]?.dust || '#ff8fcf', 6);
          const h = hidden.get(k);
          hidden.delete(k);
          if (h === 'exit') exit = { x, y };
          else if (h) items.set(k, { x, y, type: h });
          break;
        }
      }
    }
  }
  player = me;
  sfx.boom();
  buzz(35);
}

function takeItem(type) {
  if (type === 'orb') player.maxOrbs++;
  if (type === 'range') player.range = Math.min(8, player.range + 1);
  if (type === 'speed') player.speed = Math.min(5.4, player.speed + 0.7);
  if (type === 'life') lives++;
  if (type === 'shield') player.shield = true;
  earn(50); if (duel) player.items++;
  sfx.item();
}

function hurt(cause) {
  if (player.safe > 0 || demo) return;
  if (!player.bot) buzz(120);
  sfx.hit();
  burst(player.x, player.y, '#ffb84d', 16);
  if (player.shield) { player.shield = player.spare > 0; player.spare--; player.safe = 2; return; }
  if (duel) return fallMan(cause);
  loseLife();
}

function loseLife() {
  if (--lives <= 0) return finish('over');
  noteSlip();
  orbs = []; flames.clear(); spores = [];
  Object.assign(player, { x: 1, y: 1, dx: 0, dy: 1, safe: 3, slide: 0 });
}

function finish(result) {
  if (demo) return; // kapıdan sonra harita anlatılır
  if (result !== 'won') noteFail();
  if (result !== 'won' && level.land === 'bridge') return fallIn();
  if (result === 'won') {
    earn(Math.ceil(timeLeft) * 5);
    if (floor < ARENA - 1) {
      floorScore = score;
      const { maxOrbs, range, speed, shield } = player;
      kit = { maxOrbs, range, speed, shield };
      const passed = floor + 1, next = passed === 3 ? 4 : passed; // yüzerek geçen köprüyü atlar
      save({ floor: next, kit, score, pick: passed === 2 });
      return showMap(passed);
    }
    save(null);
  }
  enterScore(floor + 1, score, inArena());
  if (result === 'won') playScene('finale', () => setMode('won'));
  else { save(null); setMode('over'); }
}

// Aynı satır veya sütunda, arada engel yokken oyuncuya doğru yön
function sight(b) {
  const px = Math.round(player.x), py = Math.round(player.y);
  if ((px !== b.fx) === (py !== b.fy)) return null;
  const dx = Math.sign(px - b.fx), dy = Math.sign(py - b.fy);
  for (let x = b.fx + dx, y = b.fy + dy; ; x += dx, y += dy) {
    if (isWall(x, y) || crystals.has(key(x, y)) || orbAt(x, y)) return null;
    if (x === px && y === py) return [dx, dy];
  }
}

function castSpores() {
  const px = Math.round(player.x), py = Math.round(player.y), near = [];
  for (let y = py - 2; y <= py + 2; y++) for (let x = px - 2; x <= px + 2; x++)
    if ((x !== px || y !== py) && !isWall(x, y) && !crystals.has(key(x, y))) near.push([x, y]);
  for (const [x, y] of [[px, py], ...shuffle(near).slice(0, 6)]) spores.push({ x, y, t: SPORE_WARN + SPORE_LIVE });
}

const ventTime = ([x, y]) => (clock + (x * 7 + y * 3) % VENT_CYCLE) % VENT_CYCLE;
const ventHot = v => ventTime(v) > VENT_CYCLE - VENT_FIRE;

function stepFoe(b, dt) {
  if (demo) return; // anlatımda kurdu senaryo yürütür
  const kind = FOES[b.type];
  if (kind.high) { b.safe = Math.max(0, b.safe - dt); return stepEagle(b, kind, dt); }
  const free = (x, y) => !isWall(x, y) && (kind.flies || !crystals.has(key(x, y))) && !orbAt(x, y) && !(kind.fish && isSand(x, y)) && !(b.den && !inDen(x, y));
  // Yoluna top konduysa geldiği kareye döner
  if ((b.tx !== b.fx || b.ty !== b.fy) && orbAt(b.tx, b.ty) && !orbAt(b.fx, b.fy)) {
    [b.tx, b.fx] = [b.fx, b.tx]; [b.ty, b.fy] = [b.fy, b.ty];
    b.dx = -b.dx; b.dy = -b.dy;
  }
  b.safe = Math.max(0, b.safe - dt);
  b.rest = Math.max(0, (b.rest || 0) - dt);
  const d = (b.hunt ? kind.hunt : b.angry ? kind.lunge : kind.speed + (kind.hp - b.hp) * .2) * dt;
  b.x = toward(b.x, b.tx, d); b.y = toward(b.y, b.ty, d);
  if (b.x !== b.tx || b.y !== b.ty) return;
  b.fx = b.tx; b.fy = b.ty;
  if (kind.dash && stepSnake(b, kind, dt, free)) return;
  if (kind.bear && stepBear(b, kind, dt, free)) return;
  if (kind.fish && stepFish(b, kind, dt, free)) return;
  if (kind.step && kind.step(b, kind, dt, free)) return;
  if (kind.pride && stepPride(b, kind, dt, free)) return;
  const ways = DIRS.filter(([dx, dy]) => free(b.fx + dx, b.fy + dy));
  b.angry = false;
  if (!ways.length) return;
  // Balık avına, şövalye ve ejderhalar ara sıra (seek) oyuncuya yönelir
  let aim = null;
  if (kind.fish) aim = preyWay(b, kind, ways);
  else if (!b.den && Math.random() < (kind.seek || 0)) {
    aim = [...ways].sort((p, q) => Math.hypot(player.x - b.fx - p[0], player.y - b.fy - p[1]) - Math.hypot(player.x - b.fx - q[0], player.y - b.fy - q[1]))[0];
  }
  const onward = ways.filter(([dx, dy]) => !(dx === -b.dx && dy === -b.dy));
  const straight = onward.find(([dx, dy]) => dx === b.dx && dy === b.dy);
  const pick = aim || (straight && Math.random() < 0.65 ? straight
    : (onward.length ? onward : ways)[Math.floor(Math.random() * (onward.length || ways.length))]);
  [b.dx, b.dy] = pick;
  b.tx = b.fx + b.dx; b.ty = b.fy + b.dy;
}

function walk(dt) { // kahramanın adımı; savaşta rakipleri stepBot yürütür
  player.safe = Math.max(0, player.safe - dt);
  if (duel && player.bot) return stepBot(player, dt);
  const [dx, dy] = direction();
  player.moving = !!(dx || dy);
  if (player.moving) {
    player.dx = dx; player.dy = dy;
    movePlayer(dx, dy, player.speed * (swims() ? .9 : 1) * dt); // yüzerken biraz yavaş
    player.slide = level.ice ? 1 : 0;
  } else if (player.slide > 0) {
    // Buzda durunca aynı yönde yavaşlayarak kayar
    movePlayer(player.dx, player.dy, player.speed * player.slide * .8 * dt);
    player.slide = Math.max(0, player.slide - dt * 2.6);
  }
}
function touch1() { // aldığı güç, kapı ve onu yakanlar
  const pk = key(Math.round(player.x), Math.round(player.y));
  const it = items.get(pk);
  if (it) { items.delete(pk); takeItem(it.type); }
  if (exit && !foes.length && Math.hypot(player.x - exit.x, player.y - exit.y) < 0.35) return finish('won');
  const vents = level.vents || [], fire = flames.get(pk);
  if (fire) hurt({ by: fire.by });
  else if (foes.some(b => FOES[b.type].hits ? FOES[b.type].hits(b, player.x, player.y) : (!FOES[b.type].high || eagleHurts(b)) && Math.hypot(b.x - player.x, b.y - player.y) < FOES[b.type].reach)) hurt('beast');
  else if (spores.some(q => q.t < SPORE_LIVE && key(q.x, q.y) === pk) || vents.some(v => key(...v) === pk && ventHot(v))) hurt('fire');
}
function update(dt) {
  clock += dt;
  timeLeft -= dt;
  banner = Math.max(0, banner - dt);
  if (timeLeft <= 0 && !duel) {
    timeLeft = level.time;
    sfx.hit();
    loseLife();
    if (mode !== 'play') return;
  }
  eachMan(() => walk(dt));

  const vents = level.vents || [];
  for (const o of orbs) {
    if (vents.some(v => v[0] === o.x && v[1] === o.y && ventHot(v))) o.t = 0; // baca topu ateşler
    if (!o.solid && Math.max(Math.abs(player.x - o.x), Math.abs(player.y - o.y)) >= 0.75) o.solid = true;
    o.t -= dt;
  }
  let due;
  while ((due = orbs.find(o => o.t <= 0))) explode(due);

  for (const [k, f] of flames) if ((f.t -= dt) <= 0) flames.delete(k);
  spores = spores.filter(q => (q.t -= dt) > 0);
  sparks = sparks.filter(s => { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; return s.t > 0; });

  const before = foes.length;
  foes = foes.filter(b => {
    facing(b, () => stepFoe(b, dt));
    if (FOES[b.type].dash) crawl(b);
    const mid = FOES[b.type].dash && midBody(b);
    const kind = FOES[b.type], hot = flames.get(key(Math.round(b.x), Math.round(b.y))) || mid && flames.get(key(Math.round(mid[0]), Math.round(mid[1])));
    if (!hot || b.safe > 0 || kind.high && !eagleLow(b) || kind.armor?.(b, hot)) return true;
    b.safe = 1.6;
    burst(b.x, b.y, FOES[b.type].boss ? '#7fe6b4' : '#ffd9a0', 12);
    if (--b.hp > 0) { sfx.sting(); return true; }
    earn(kind.score); if (duel && duel.men[hot.by]) duel.men[hot.by].beasts++;
    kind.fall?.(b);
    return false;
  });
  if (before && !foes.length && !duel) { spores = []; sfx.door(); }
  if (level.sand) lakeStep(dt);
  if (level.bears) bearStep(dt);
  if (level.grass) prideStep(dt);
  LANDS[level.land].step?.(dt);
  if (!demo) { hissNear(dt); cryFar(dt); }

  eachMan(touch1);
  if (duel) warStep(dt);
}

/* ---------- Girdi ---------- */
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const $ = id => document.getElementById(id);
const held = []; // basılı yön tuşları, en son basılan önce
const KEYS = {
  ArrowRight: 0, KeyD: 0, ArrowLeft: 1, KeyA: 1, ArrowDown: 2, KeyS: 2, ArrowUp: 3, KeyW: 3,
};
let stick = null, firePointer = null; // stick: {id, bx, by, x, y, dir}

const direction = () => demo ? demo.dir || [0, 0] : (stick?.dir || (held.length ? DIRS[KEYS[held[0]]] : [0, 0]));

addEventListener('keydown', e => {
  if (e.code in KEYS) {
    e.preventDefault();
    if (!held.includes(e.code)) held.unshift(e.code);
  } else if (e.code === 'Space' && mode === 'play') {
    e.preventDefault();
    if (!e.repeat) dropOrb();
  } else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (mode === 'play') setMode('pause'); else if (mode === 'pause') resume();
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
const autoPause = () => { held.length = 0; stick = null; firePointer = null; if (mode === 'demo') endDemo(); if (mode === 'play' || mode === 'scene') setMode('pause'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
addEventListener('blur', autoPause);
addEventListener('pagehide', saveRun);
portrait.addEventListener('change', e => { if (e.matches) autoPause(); });

/* ---------- Ekranlar ---------- */
const touch = matchMedia('(pointer: coarse)').matches;

// Oynayan sahne: {name, t, done, goal}; goal: başlama tuşunun açacağı bölüm
let scene = null;
function playScene(name, done, goal) {
  scene = { name, t: 0, done, goal };
  setMode('scene');
  render(); // katmanlar müzikten önce boyansın
  unlockAudio().then(() => { if (scene?.name === name) { scene.t = 0; if (conf.music) playSong(SCENES[name].song()); } });
}
function endScene() {
  if (!scene) return;
  const { done } = scene;
  leaveScene();
  done();
}
function leaveScene() { strike(); scene = null; stopSong(); }
function resume() {
  unlockAudio();
  setMode(scene ? 'scene' : 'play');
}

function setMode(m) {
  const from = mode;
  mode = m;
  document.body.dataset.mode = m;
  if (m === 'pause') { audio?.suspend(); saveRun(); }
  if (m === 'menu') duel = null;
  if (m !== 'play' && m !== 'pause') bandStop();
  if (m !== 'play') { stick = null; firePointer = null; held.length = 0; }
  $('home').hidden = m !== 'menu';
  if (TUNES[from] && from !== m) stopSong();
  if (m === 'menu' && testing) { testing = false; saved = store.get('save'); top5 = store.get('top') || []; }
  if (m === 'menu') { showPage('menu'); if (from !== 'menu') dropPhoto(); menuMusic(); }
  $('screen').hidden = !['pause', 'won', 'over'].includes(m);
  $('skip').hidden = m !== 'scene' && m !== 'demo';
  skipText();
  $('pause').hidden = m !== 'play'; $('voice').hidden = m !== 'demo';
  if (m === 'demo') { voiceText(); menuMusic(); }
  showBack(); showTips();
  const [title, go] = { pause: [TXT.paused, TXT.resume], won: [TXT.won, TXT.again], over: [TXT.over, TXT.retry] }[m] || [];
  if (!title) return dropCard();
  const end = m !== 'pause';
  $('share').hidden = !end; $('share').textContent = TXT.share[0];
  if (end) makeCard(m === 'won'); else dropCard();
  $('title').textContent = title; $('go').textContent = go; $('alt').textContent = TXT.menu;
  $('text').textContent = duel ? `${duel.men.map(p => fighterName(p.id)).join(' – ')} · ${placeName(floor)}` : `${inArena() ? TXT.arena[1] : fill(TXT.stage, floor + 1)} · ${TXT.score} ${score}`;
  const listed = end && !inArena(); $('rank').hidden = $('list').hidden = !listed;
  $('rank').textContent = myRank ? fill(TXT.rank, myRank) : TXT.noRank;
  $('rank').className = myRank ? 'yes' : '';
  $('list').replaceChildren(...(listed ? [scoreTable(myRank)] : []));
}
function begin(n, startKit, startScore) {
  kit = startKit; floorScore = startScore;
  startFloor(n);
}
function crossBy(n) { // nehirde seçilen yol: 3 yüzerek, 4 köprüden
  if (scene?.name !== 'map' || trip.to !== FORK) return;
  leaveScene();
  save({ floor: n - 1, kit, score: floorScore, via: n });
  showMap(FORK, n);
}
function fallIn() { // köprüyü geçemeyen Emrah suya düşer, artık yüzmek zorunda
  trip.via = 3;
  save({ floor: 2, kit, score: floorScore });
  playScene('fall', () => stageFilm(3), 3);
}
function showMap(from, to = from === 2 ? FORK : from === 3 ? 5 : from + 1) { // Emrah haritada yürür, sonra o bölümün filmi başlar
  for (const n of [from, to]) if (n === 3 || n === 4) trip.via = n;
  Object.assign(trip, { from, to });
  playScene('map', () => stageFilm(to), to === FORK ? 0 : to);
}
const stageFilm = n => playScene('stage' + n, null, n);
// Harita, varılan yerin filmi varsa ona geçer; seçimde ve filmi olmayan bölümde oyuncuyu bekler
const sceneEnd = () => scene.name !== 'map' ? SCENES[scene.name].dur : SCENES['stage' + trip.to] ? mapReadyAt() + 1 : Infinity;
const filmOver = () => scene.t >= SCENES[scene.name].end; // haritada ve düşüşte end yok
// Bu oyunda filmi sonuna kadar izlenen bölümler: başlama tuşu ilk seferde filmin sonunda, sonrakilerde en başta çıkar.
// Kaydedilmez: uygulama yeniden açılınca ve yeni oyunda her film yine ilk kez izleniyor sayılır
let seen = [];
const canCross = t => t >= mapReadyAt() || seen.includes(3) || seen.includes(4); // kıyıdaki seçim tuşları
const canStart = goal => seen.includes(goal) || filmOver();
// Bu oyuncu açılış hikâyesini sonuna kadar izledi mi: kayıt oyuncuya aittir, yeni bir isimle girilince hikâye yine geçilemez
let told = !!store.get('intro');
const markTold = () => { told = true; store.set('intro', true); };
if (!told && (saved?.floor || saved?.run || top5.length)) markTold(); // bu kuraldan önce oynayanlar izlemişti
const tellStory = () => playScene('intro', () => { markTold(); showMap(0); });
function noteFilm() {
  const n = scene?.goal;
  if (n && filmOver() && !seen.includes(n)) seen.push(n);
}
// Film yazısı geri ve geç tuşlarının arasına sığar; başlama tuşu ve seçim yazının hemen altındadır
const capPad = () => { measureSkip(); return { top: view.top, bottom: view.b * .4, side: Math.max(66 + Math.max(view.l, view.r), skipRoom) }; };
let skipRoom = 0, skipLook = '', capY = 0;
function measureSkip() {
  const b = $('skip'), look = b.hidden || b.className ? '' : b.textContent + view.w;
  if (look !== skipLook) { skipLook = look; skipRoom = look ? view.w - b.getBoundingClientRect().left + 10 : 0; }
}
function drawFilm() {
  const y = Math.round(drawScene(ctx, view.w, view.h, scene.name, scene.t, capPad()));
  if (y !== capY) { capY = y; document.documentElement.style.setProperty('--cap', y + 'px'); }
}
function skipText() { // bölüm filmlerinde geç yok, o bölümü başlatan tek tuş çıkar; nehir kıyısında seçim tuşları
  if (mode === 'scene') noteFilm();
  const shore = mode === 'scene' && scene?.name === 'map' && trip.to === FORK, fork = shore && canCross(scene.t), goal = mode === 'scene' && scene?.goal;
  const text = (goal ? TXT.fight[goal - 1] : scene?.name === 'intro' ? TXT.setOff : TXT.skip) + ' ›';
  if ($('skip').textContent !== text) $('skip').textContent = text;
  const watch = mode === 'play' && !!duel?.skip; // elenen oyuncu kalan savaşı geçebilir
  $('skip').className = goal ? 'set' : watch ? 'war' : '';
  $('skip').hidden = !watch && (shore || mode !== 'scene' && mode !== 'demo' || goal && !canStart(goal) || scene?.name === 'intro' && !told);
  if ($('choose').hidden === fork) { $('choose').hidden = $('cross').hidden = !fork; $('by-bridge').textContent = TXT.fight[3]; $('by-swim').textContent = TXT.fight[2]; }
}
function skip() {
  if (duel) return skipWar();
  if (demo) return endDemo();
  const { name, goal } = scene;
  if (goal && !canStart(goal) || name === 'intro' && !told) return;
  if (goal) { leaveScene(); startFloor(goal - 1); return setMode('play'); }
  if (name !== 'map') endScene(); // kıyıda seçim tuşlarından biri beklenir
}
function newGame() {
  fails = NO_FAILS;
  seen = [];
  easy = !conf.hard;
  begin(0, { ...START_KIT }, 0);
  trip.via = 4;
  save({ floor: 0, kit, score: 0 });
  tellStory();
}
function retry() { // bölümün filmi yeniden açılır, başlama tuşu beklemeden çıkar
  easy ||= !conf.hard; // ipucundan Normal'e geçtiyse
  const n = floor + 1;
  if (!seen.includes(n)) seen.push(n); // kayıttan dönen oyuncu bu filmi görmüştü
  save({ floor, kit, score: floorScore }); // filmdeyken menüye dönerse bölüm kaybolmasın
  stageFilm(n);
}
function testStage(n) { // GEÇİCİ: bölümün başındaki yürüyüşe ve filme atlar
  testing = true; easy = !conf.hard; fails = NO_FAILS;
  if (!n) return newGame();
  begin(n, { maxOrbs: Math.min(3, 1 + n), range: Math.min(5, 2 + n), speed: 4.1, shield: false }, 0);
  showMap(n === 3 ? 2 : n); // 3 ve 4: nehirdeki seçim
}
$('go').addEventListener('click', () => {
  $('go').blur();
  if (mode === 'pause') return resume();
  if (inArena()) return startArena();
  mode === 'over' ? retry() : newGame();
});
function toMenu() { // kaldığı yer kaydedilir, menüden devam edilir
  saveRun();
  if (scene) leaveScene();
  setMode('menu');
}
$('alt').addEventListener('click', () => { $('alt').blur(); toMenu(); });
function showBack() { // geri tuşu ana menü dışında her sayfada
  const guide = !$('guide').hidden;
  $('back').hidden = mode === 'menu' && page === 'menu' && !guide;
  $('back').classList.toggle('guide', guide);
}
$('back').addEventListener('click', () => {
  $('back').blur();
  if (!$('tip').hidden) closeTip();
  else if (!$('guide').hidden) { $('guide').hidden = true; showBack(); }
  else if (mode === 'menu') showPage(backFrom(page));
  else if (mode === 'demo') endDemo(); // nereden açıldıysa oraya
  else if (mode === 'pause') resume();
  else toMenu();
});
$('voice').addEventListener('click', () => { $('voice').blur(); toggleVoice(); });
$('by-bridge').addEventListener('click', () => { $('by-bridge').blur(); crossBy(4); });
$('by-swim').addEventListener('click', () => { $('by-swim').blur(); crossBy(3); });
$('skip').addEventListener('click', () => { $('skip').blur(); skip(); });
$('pause').addEventListener('click', () => setMode('pause'));

/* ---------- Çizim ---------- */
const view = { w: 0, h: 0, t: 0, ox: 0, oy: 0, l: 0, r: 0, b: 0, dpr: 1 };
let ground, crystalArt, glowArt, backArt = null; // crystalArt: kırılabilenlerin çeşitleri

function sheet(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * view.dpr); c.height = Math.ceil(h * view.dpr);
  const g = c.getContext('2d');
  g.scale(view.dpr, view.dpr);
  draw(g);
  return c;
}
function layout() {
  const s = getComputedStyle($('safe'));
  const l = parseFloat(s.paddingLeft) || 0, r = parseFloat(s.paddingRight) || 0, top = parseFloat(s.paddingTop) || 0, b = parseFloat(s.paddingBottom) || 0;
  const w = innerWidth, h = innerHeight;
  Object.assign(view, { w, h, l, r, b, top, dpr: Math.min(devicePixelRatio || 1, 2) });
  // Yanlarda HUD ve parmaklar için yer kalır
  view.t = Math.max(12, Math.floor(Math.min((h - top) / ROWS, (w - 2 * Math.max(l, r) - 176) / COLS)));
  view.ox = Math.round((w - view.t * COLS) / 2);
  view.oy = Math.round(top + (h - top - view.t * ROWS) / 2);
  canvas.width = Math.round(w * view.dpr); canvas.height = Math.round(h * view.dpr);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  bakeArt();
}

function bakeArt() {
  const t = view.t, land = LANDS[level.land];
  glowArt = sheet(t * 3, t * 3, g => {
    const r = g.createRadialGradient(1.5 * t, 1.5 * t, 0, 1.5 * t, 1.5 * t, 1.5 * t);
    r.addColorStop(0, `rgba(${land ? land.glow : '255,196,96,.42'})`); r.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = r; g.fillRect(0, 0, 3 * t, 3 * t);
  });
  backArt = land ? sheet(view.w, view.h, g => land.back(g, view.w, view.h, t)) : null;
  if (land) {
    ground = sheet(t * COLS, t * ROWS, g => { g.scale(t, t); land.ground(g); });
    crystalArt = [0, 1, 2].map(s => sheet(t, t, g => { g.scale(t, t); land.bush(g, s); }));
  }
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
  disc(g, .5, .5, .31, .31, { orb: '#f0bf62', range: '#c23a7e', speed: '#1f8f86', shield: '#4a5fd0', life: '#b3263f' }[type]);
  if (type === 'orb') {
    g.save(); g.translate(.23, .22); g.scale(.54, .54); drawBomb(g, heroBomb()); g.restore();
  } else if (type === 'range') {
    g.fillStyle = '#fff'; g.fillRect(.28, .46, .44, .08); g.fillRect(.46, .28, .08, .44);
  } else if (type === 'speed') {
    poly(g, [[.32, .34], [.5, .5], [.32, .66]], '#fff'); poly(g, [[.52, .34], [.7, .5], [.52, .66]], '#fff');
  } else if (type === 'life') heart(g, .5, .5, .15, '#fff');
  else {
    poly(g, [[.5, .28], [.68, .36], [.65, .57], [.5, .72], [.35, .57], [.32, .36]], '#fff');
  }
}

function drawExit(g) {
  const openNow = !foes.length;
  disc(g, .5, .5, .45, .45, '#0d0920');
  g.lineWidth = .08; g.lineCap = 'round';
  g.strokeStyle = openNow ? '#5fe3d6' : '#6a5a94';
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + (openNow ? clock * 2.5 : 0);
    g.beginPath(); g.arc(.5, .5, .38, a, a + 1.3); g.stroke();
    g.beginPath(); g.arc(.5, .5, .2, -a, -a + 1.3); g.stroke();
  }
}

function bombCount(n, x, y, size, align = 'left', id = heroBomb()) { // bombanın resmi ve yanında sayı; y satırın ortası
  const text = String(n || 0), s = size * 1.7; label(text, align === 'left' ? x + s + 3 : x, y + size * .36, size, '#f4ecff', align);
  ctx.save(); ctx.translate(align === 'left' ? x : x - ctx.measureText(text).width - s - 3, y - s / 2); ctx.scale(s, s); drawBomb(ctx, id); ctx.restore();
}
function drawOrb(g, o) { // fitil kalan süreyi gösterir
  const s = 1 + Math.sin((FUSE - o.t) * 9) * .06;
  disc(g, .5, .89, .28, .06, 'rgba(10,6,28,.45)');
  g.translate(.5, .88); g.scale(s, s); g.translate(-.5, -.88);
  drawBomb(g, duel ? duel.men[o.by].id : heroBomb(), Math.max(0, o.t / FUSE), clock);
}

function drawFlame(g, f) {
  const p = f.t / FLAME, s = .5 * Math.min(1, p * 1.8);
  g.globalAlpha = Math.min(1, p * 2);
  g.fillStyle = '#e4572e'; g.fillRect(.5 - s, .5 - s, 2 * s, 2 * s);
  poly(g, [[.5, .5 - s], [.5 + s, .5], [.5, .5 + s], [.5 - s, .5]], '#ffb84d');
  disc(g, .5, .5, s * .5, s * .5, '#fff3cf');
}

function drawPlayer(g) {
  const p = player;
  if (p.safe > 0 && Math.floor(clock * 10) % 2) g.globalAlpha = .4;
  if (swims()) duel ? fighterSwim(g, p.id) : drawSwimmer(g);
  else { disc(g, .5, .92, .28, .06, 'rgba(10,6,28,.5)'); (duel ? (q, o) => fighterMini(q, p.id, o) : hero)(g, { dx: p.dx, dy: p.dy, step: p.moving ? Math.sin(clock * 16) : 0, t: clock }); }
  if (p.shield) {
    g.strokeStyle = '#9db0ff'; g.lineWidth = .05;
    g.beginPath(); g.arc(.5, .45, .58, 0, 6.2832); g.stroke();
  }
}

function drawVent(g, v) {
  const t = ventTime(v), warn = t > VENT_CYCLE - VENT_FIRE - VENT_WARN;
  disc(g, .5, .5, .36, .36, '#150b10'); disc(g, .5, .5, .28, .28, warn ? '#d9431f' : '#4a2a2a');
  for (const y of [.36, .5, .64]) line(g, [[.28, y], [.72, y]], '#150b10', .05);
  if (ventHot(v)) {
    const w = Math.sin(clock * 30) * .05;
    poly(g, [[.14, .8], [.2 + w, .2], [.36, .45], [.5 - w, -.15], [.64, .45], [.8 + w, .2], [.86, .8]], '#ff6a2b');
    poly(g, [[.3, .8], [.38, .4], [.5 + w, .15], [.62, .4], [.7, .8]], '#ffe08a');
  }
}

function drawSpore(g, q) {
  if (q.dir) return drawHeat(g, q);
  if (q.t > SPORE_LIVE) {
    const p = 1 - (q.t - SPORE_LIVE) / SPORE_WARN;
    g.globalAlpha = .5; disc(g, .5, .5, .44 * p, .44 * p, '#ff7a3c'); g.globalAlpha = 1;
    g.strokeStyle = '#ffe0a0'; g.lineWidth = .05; g.beginPath(); g.arc(.5, .5, .44, 0, 6.2832); g.stroke();
    // Yukarıdan düşen ateş topu
    const y = .5 - (1 - p) * 4; g.drawImage(dotOf('255,190,80'), .2, y - .5, .6, .8); disc(g, .5, y, .13, .15, '#fff0b8');
  } else {
    g.globalAlpha = Math.min(1, q.t * 3);
    for (let i = 0; i < 6; i++) disc(g, .5 + Math.cos(i + clock * 3) * .26, .5 + Math.sin(i * 1.9 + clock * 3) * .26, .22, .22, i % 2 ? '#e4482a' : '#ffb84d');
    disc(g, .5, .5, .2, .2, '#fff3cf'); g.globalAlpha = 1;
  }
}

function label(text, x, y, size, color, align, max) {
  ctx.font = `700 ${size}px ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(text, x, y, max);
}

function drawHud() {
  const lx = Math.max(12, view.l + 4), rx = view.w - Math.max(12, view.r), y = Math.max(28, view.oy + 28);
  const ly = Math.max(y, 82); // geri tuşunun altı
  if (duel) warHud(lx, ly - 14);
  for (let i = 0; i < (duel ? 0 : lives); i++) {
    heart(ctx, lx + 8 + i * 20, ly - 6, 8, '#ff5f80');
  }
  if (!duel) label(String(score), lx, ly + 32, 20, '#f4ecff', 'left');
  const side = view.ox - Math.max(12, view.l, view.r) - 6; // tahtanın yanında kalan yer
  const s = Math.max(0, Math.ceil(timeLeft));
  label(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, rx, y + 52, 20, s <= 30 ? '#ff8a7a' : '#f4ecff', 'right');
  if (!duel) bombCount(player.bombs, rx, y + 68, 16, 'right');
  if (!duel) label(foes.length ? fill(TXT.foes, foes.length) : exit ? TXT.goDoor : TXT.findDoor, rx, y + 90, 12, foes.length ? '#b9a9e0' : '#5fe3d6', 'right', side);
  if (!demo && !(banner > 0 && mode === 'play')) { // en altta, kenar sırasının üstünde bölümün numarası ve adı
    const t = view.t, size = Math.min(15, t * .42), cx = view.ox + t * COLS / 2, cy = Math.min(view.oy + t * (ROWS - .5), view.h - view.b - size * .8), name = duel ? placeName(floor) : inArena() ? TXT.arena[1] : `${fill(TXT.stage, floor + 1)}: ${TXT.levels[floor][0]}`;
    ctx.font = `700 ${size}px ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    const w = Math.min(ctx.measureText(name).width, t * (COLS - 3));
    box(ctx, cx - w / 2 - 12, cy - size * .8, w + 24, size * 1.6, size * .8, 'rgba(18,13,38,.85)');
    label(name, cx, cy + size * .35, size, '#ffd98a', 'center', w);
  }
  const boss = foes.find(b => FOES[b.type].boss);
  if (boss && !duel) for (let i = 0; i < FOES[boss.type].hp; i++) box(ctx, rx - 14 - i * 18, y + 98, 14, 8, 3, i < boss.hp ? '#ff6a4c' : '#4a3a55');
  if (banner > 0 && mode === 'play') { // bölüm başında adı ve ipucu: en altta, Emrah'ın ve hayvanların önünü kapatmaz
    const mid = view.ox + view.t * COLS / 2, wide = view.t * (COLS - 3), [name, hint] = duel ? [placeName(floor), WAR().hint] : inArena() ? TXT.arena.slice(1) : TXT.levels[floor], title = duel || inArena() ? name : `${floor + 1}. ${name}`;
    const font = (n, s) => { ctx.font = `700 ${s}px ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; return ctx.measureText(n).width; };
    const w = Math.min(wide, Math.max(font(title, 18), font(hint, 14))) + 32, y = view.h - Math.max(4, view.b * .4) - 50;
    ctx.globalAlpha = Math.min(1, banner * 2.5);
    box(ctx, mid - w / 2, y, w, 50, 12, 'rgba(12,8,26,.88)');
    label(title, mid, y + 21, 18, '#ffc65c', 'center', wide);
    label(hint, mid, y + 40, 14, '#f4ecff', 'center', wide);
    ctx.globalAlpha = 1;
  }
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
  disc(ctx, fx, fy, 42, 42, '#ffb84d'); disc(ctx, fx, fy, 38, 38, '#4a3a78');
  ctx.save(); ctx.translate(fx - 29, fy - 33); ctx.scale(58, 58); drawBomb(ctx, heroBomb()); ctx.restore();
  ctx.globalAlpha = 1;
}

function render() {
  const { t, ox, oy } = view;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  ctx.fillStyle = '#120d26'; ctx.fillRect(0, 0, view.w, view.h);
  if (scene) return drawFilm();
  if (backArt) ctx.drawImage(backArt, 0, 0, view.w, view.h);
  ctx.drawImage(ground, ox, oy, t * COLS, t * ROWS);
  if (LANDS[level.land]?.live) { ctx.save(); ctx.translate(ox, oy); ctx.scale(t, t); LANDS[level.land].live(ctx); ctx.restore(); }
  for (const v of level.vents || []) at(v[0], v[1], g => drawVent(g, v));
  if (exit) at(exit.x, exit.y, drawExit);
  for (const i of items.values()) at(i.x, i.y, g => drawItem(g, i.type));
  for (const k of crystals) {
    const [x, y] = k.split(',').map(Number);
    ctx.drawImage(crystalArt[Math.floor(rnd(x * 31 + y * 17) * crystalArt.length)], ox + x * t, oy + y * t, t, t);
  }
  for (const o of orbs) at(o.x, o.y, g => drawOrb(g, o));
  for (const f of flames.values()) at(f.x, f.y, g => drawFlame(g, f));
  for (const q of spores) at(q.x, q.y, g => drawSpore(g, q));
  for (const b of foes) at(b.x, b.y, g => FOES[b.type].draw(g, b));
  if (!player.out) ctx.drawImage(glowArt, ox + (player.x - 1) * t, oy + (player.y - 1.1) * t, 3 * t, 3 * t);
  if (duel) drawMen(); else at(player.x, player.y, drawPlayer);
  if (level.bears) at(player.x, player.y, sayDayi);
  for (const b of foes) if (FOES[b.type].over) at(b.x, b.y, g => FOES[b.type].over(g, b));
  if (LANDS[level.land]?.over) { ctx.save(); ctx.translate(ox, oy); ctx.scale(t, t); LANDS[level.land].over(ctx); ctx.restore(); }
  for (const s of sparks) {
    ctx.globalAlpha = s.t * 2; ctx.fillStyle = s.color;
    ctx.fillRect(ox + (s.x + .46) * t, oy + (s.y + .46) * t, t * .1, t * .1);
  }
  ctx.globalAlpha = 1;
  if (demo) { drawControls(); return drawDemo(ctx, view.w, view.h); }
  drawHud();
  if (mode === 'play') drawControls();
}

/* ---------- Döngü ---------- */
let last = 0, acc = 0, kept = 0;
function frame(now) {
  // Sabit adım: oyun 60 ve 120 Hz ekranda aynı hızda akar
  acc += Math.min(0.1, (now - last) / 1000);
  if (mode === 'scene') {
    scene.t += Math.min(0.5, (now - last) / 1000); // müzikle birlikte aksın
    if (scene.t >= sceneEnd()) endScene();
    else skipText();
  }
  last = now;
  while (acc >= STEP) { if (demo) demoStep(STEP); for (let i = duel ? duel.fast : 1; i-- && (mode === 'play' || demo);) update(STEP); acc -= STEP; }
  if (mode === 'play' && now - kept > 5000) { kept = now; saveRun(); } // uygulama birden kapansa da kaldığı yer durur
  bandStep();
  if (mode !== 'menu') render();
  requestAnimationFrame(frame);
}

addEventListener('resize', layout);
// iOS dönüşten hemen sonra eski ölçüyü verebiliyor
addEventListener('orientationchange', () => { setTimeout(layout, 150); setTimeout(layout, 600); });

wireCard();
startFloor(0);
layout();
applyText();
setMode('menu');
dropPhoto();
requestAnimationFrame(t => { last = t; frame(t); });

if ('serviceWorker' in navigator && location.protocol === 'https:')
  navigator.serviceWorker.register('sw.js').catch(() => {});

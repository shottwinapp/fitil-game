'use strict';
/* Tek bölümlük en zor oyun: her hayvandan bir tane, her birinin kendi köşesi; Baba Ejderha sağ altta gezinerek bekler */
const ARENA = 10, // LEVELS içindeki yeri
  POND = (x, y) => x > 0 && x < 5 && y > 5 && y < 10;
const ARENA_LEVEL = {
  time: 300, crystals: 26, land: 'arena', bears: true,
  foes: ['father', 'king', 'bear', 'alpha', 'cobra', 'gold', 'piranha'],
  at: { father: [11, 8], king: [12, 3], bear: [8, 5], alpha: [6, 7], cobra: [4, 5], gold: [8, 3], piranha: [3, 8] },
  grass: ['11,1', '13,2', '10,3', '13,4'], meat: ['5,9', '8,7', '7,5'],
  sand: Array.from({ length: 117 }, (_, i) => [1 + i % 13, 1 + Math.floor(i / 13)]).filter(([x, y]) => !POND(x, y)).map(String),
  items: ['orb', 'orb', 'range', 'range', 'speed', 'shield', 'life'],
  map: [
    '###############',
    '#.............#',
    '#.#.#..#..#.#.#',
    '#.............#',
    '#.#.#..#..#.#.#',
    '#.............#',
    '#..#.#.#......#',
    '#........#..#.#',
    '#.#..#.#......#',
    '#.............#',
    '###############',
  ],
};
const WILD = { speed: 1.4, lunge: 1.15, hunt: 1.4, calm: .25, rest: .35, warn: .85, hiss: .85, sees: 2 }; // burada hepsi Zor'dan da hızlı ve sabırsız
function fierce() {
  for (const t of new Set(ARENA_LEVEL.foes)) for (const k in HARD[t]) FOES[t][k] = k === 'seek' ? Math.max(.6, HARD[t].seek) : (t === 'cobra' ? MILD : HARD)[t][k] * (WILD[k] || 1);
}
const inDen = (x, y) => x > 8 && y > 4; // ejderhanın köşesi
const DEN_RAIN = 5;
function denWakes(b) { // Emrah köşeye girince, vurulunca ya da üç hayvan yenilince uyanır
  if (!inDen(Math.round(player.x) + 1, Math.round(player.y) + 1) && b.hp === FOES.father.hp && foes.length > 4) { // beklerken de arada bir uzaktan ateş yağdırır
    if (b.rest <= 0 && player.safe <= 0) { b.rest = DEN_RAIN; b.roar = .8; growl(.2, .8, .8); castSpores(); }
    return false;
  }
  b.den = false; b.roar = 1; growl(.32, 1.2, .8); buzz(80);
  return true;
}
const CORNERS = [['meadow', 0, 0, 5, 6], ['crag', 5, 0, 5, 5], ['forest', 10, 0, 5, 5], ['lake', 0, 6, 5, 5], ['yard', 5, 5, 4, 6], ['roof', 9, 5, 6, 6]];
function arenaGround(g) {
  for (const [land, x, y, w, h] of CORNERS) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); LANDS[land].ground(g); g.restore(); }
  for (const [a, b, c, d] of [[5, 1, 5, 6], [10, 1, 10, 5], [5, 5, 14, 5], [9, 5, 9, 10], [5, 6, 5, 10], [1, 6, 5, 6]]) for (let i = 0, n = Math.hypot(c - a, d - b) * 5; i <= n; i++) { // köşelerin sınırı: dizili taşlar
    const x = a + (c - a) * i / n, y = b + (d - b) * i / n, r = .07 + rnd(i + a * 9 + b) * .05;
    disc(g, x + .02, y + .03, r + .02, r, 'rgba(20,14,40,.45)'); disc(g, x, y, r, r * .8, i % 2 ? '#a89cb8' : '#d6cbdc');
  }
}
LANDS.arena = {
  ground: arenaGround, back: roofBack, bush: (g, s) => s === 1 ? bridgeBox(g, 1) : s ? roofBox(g, 0) : LANDS.meadow.bush(g, 0),
  live: g => { lakeLive(g); yardLive(g); }, over: forestOver, step: yardStep,
  reset: () => { bare.clear(); for (const v of ['lion', 'wolf', 'eagle']) voxOf(v); }, glow: '255,240,200,.34', dust: '#d8cfe8',
};
function startArena() {
  testing = false; easy = false;
  unlockAudio();
  begin(ARENA, { maxOrbs: 2, range: 3, speed: 4.1, shield: false }, 0);
  setMode('play');
}

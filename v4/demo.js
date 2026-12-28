'use strict';
/* "Oyun nasıl oynanır": gerçek oyun motoru küçük bir senaryoyu oynar, telefonun sesi anlatır */
let demo = null; // {part, ops, wait, tap, ...}
const DEMO = [ // go: yürü, drop: top bırak, boom: patlama bitsin, said: cümle bitsin, hold: bekle, item: güç belirsin, foe: yılanın gideceği yer
  [['go', 3, 1], ['go', 3, 3], ['go', 3, 1], ['go', 5, 1]],
  [['drop'], ['go', 3, 1], ['go', 3, 3], ['look', 1, 0]],
  [['boom'], ['go', 3, 1], ['go', 5, 1]],
  [['item', 'range', 8, 1], ['item', 'speed', 8, 3], ['item', 'shield', 6, 3], ['item', 'life', 4, 3], ['hold', 1.2], ['go', 6, 1]],
  [['hold', 1.2], ['go', 8, 1]],
  [['hold', .8], ['go', 8, 3]],
  [['hold', .8], ['go', 6, 3]],
  [['hold', .8], ['go', 4, 3], ['look', 0, 1]],
  [],
  [['go', 8, 3], ['foe', 10, 3], ['drop'], ['go', 8, 1], ['go', 6, 1], ['look', 1, 0], ['boom']],
  [['go', 8, 1], ['go', 8, 3], ['said'], ['go', 8, 4]],
  [], // harita: Emrah bir sonraki bölüme yürür
];

const POWERS = ['orb', 'range', 'speed', 'shield', 'life', 'points'], FIRST_POWER = 3, FIGHT = FIRST_POWER + POWERS.length;

/* ---------- Seslendirme ---------- */
const talk = window.speechSynthesis;
let utter = null; // Chrome konuşma bitmeden nesneyi silmesin diye tutulur
talk?.getVoices(); // sesler arka planda yüklenir
function speak(text) { // true: konuşma başladı
  utter = null;
  if (!talk || !demo?.voice) return false;
  talk.cancel();
  const voices = talk.getVoices(), mine = voices.filter(v => v.lang.toLowerCase().startsWith(tongue));
  if (voices.length && !mine.length) return false; // o dilde ses yoksa yalnızca yazı
  const u = utter = new SpeechSynthesisUtterance(text), home = (navigator.language || '').toLowerCase();
  u.voice = mine.find(v => v.lang.toLowerCase().replace('_', '-') === home) || mine.find(v => v.default) || mine[0] || null;
  u.lang = u.voice?.lang || tongue;
  u.onend = u.onerror = () => { if (utter === u) utter = null; };
  talk.speak(u);
  return true;
}
const demoLine = () => (!touch && TXT.keys[demo.part]) || [...TXT.how.slice(0, FIRST_POWER), ...TXT.powers, ...TXT.how.slice(FIRST_POWER)][demo.part];

function startDemo(back) { // back: anlatım bitince dönülecek yer, yoksa ana menü
  unlockAudio();
  kit = { ...START_KIT }; floorScore = 0;
  startFloor(0);
  crystals = new Set(['6,1', '8,4', '1,5', '1,7', '2,7', '4,5', '5,7', '11,1', '12,1', '13,5', '10,5', '12,7', '9,7', '6,9', '3,9', '11,9']);
  hidden = new Map([['6,1', 'orb'], ['8,4', 'exit']]);
  foes = [{ type: 'snake', skin: 1, x: 12, y: 3, fx: 12, fy: 3, tx: 12, ty: 3, dx: -1, dy: 0, hp: 1, safe: 0, cast: 5 }];
  Object.assign(player, { safe: 0 });
  banner = 0;
  demo = { part: -1, ops: [], tap: 0, foe: [12, 3], dir: null, voice: false, back: typeof back === 'function' ? back : null };
  setMode('demo');
  nextPart();
}
function nextPart() {
  if (++demo.part >= DEMO.length) return endDemo();
  demo.ops = DEMO[demo.part].map(o => [...o]);
  demo.t = 0;
  if (demo.part === DEMO.length - 1) Object.assign(trip, { from: 1, to: 2 });
  const line = demoLine();
  demo.least = 1.4 + line.length * .055; // yazıyı okumaya yeten süre
  say(line);
}
function say(line) {
  demo.said = speak(line);
  demo.most = demo.said ? 5 + line.length * .16 : demo.least;
}
function voiceText(none) { // sesli anlatım tuşu: açık mı kapalı mı
  const on = !!demo?.voice;
  $('voice').querySelector('span').textContent = none ? TXT.noVoice : `${TXT.voice}: ${on ? TXT.on : TXT.off}`;
  $('voice').setAttribute('aria-pressed', on); $('voice').classList.toggle('on', on);
}
function toggleVoice() {
  demo.voice = !demo.voice;
  talk?.cancel(); utter = null; demo.t = 0;
  say(demoLine());
  const none = demo.voice && !demo.said;
  if (none) demo.voice = false;
  voiceText(none);
}
function endDemo() {
  if (!demo) return;
  const { back } = demo;
  demo = null; utter = null; stick = null; firePointer = null;
  talk?.cancel();
  if (back) back(); else setMode('menu');
}
function askHint() { // haritadan anlatıma gider, bitince aynı bölümün haritasına döner
  const s = scene, road = { ...trip }, at = [floor, { ...kit }, floorScore];
  leaveScene();
  startDemo(() => {
    Object.assign(trip, road);
    begin(...at);
    scene = { ...s, t: mapReadyAt() };
    setMode('scene');
  });
}
function demoStep(dt) { // her oyun adımından önce
  const d = demo, p = player;
  d.t += dt; d.dir = null; timeLeft = level.time;
  if ((d.tap -= dt) <= 0) firePointer = null;
  if (d.part === 1) for (const o of orbs) o.t = Math.max(o.t, .5); // anlatım bitmeden patlamasın
  const b = foes[0];
  if (b) { // yılan senaryodaki kareye yürür, sonra bekler
    const go = d.part >= FIGHT ? d.foe : [12 + Math.round(Math.sin(clock * .8)), 3];
    b.tx = b.fx = b.x; b.ty = b.fy = b.y; b.dx = Math.sign(Math.round((go[0] - b.x) * 20)); b.dy = 0;
    b.x = toward(b.x, go[0], dt * 1.5); b.tx = b.fx = b.x;
  }
  const [op, x, y] = d.ops[0] || [];
  if (op === 'go') {
    const dx = x - p.x, dy = y - p.y;
    if (Math.abs(dx) + Math.abs(dy) < .05) { p.x = x; p.y = y; d.ops.shift(); }
    else d.dir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
  } else if (op === 'hold') { if ((d.ops[0][1] -= dt) <= 0) d.ops.shift(); }
  else if (op === 'item') { const [, type, ix, iy] = d.ops.shift(); items.set(key(ix, iy), { x: ix, y: iy, type }); burst(ix, iy, '#ffe3a0', 10); }
  else if (op === 'drop') { dropOrb(); d.tap = .45; firePointer = -1; d.ops.shift(); }
  else if (op === 'look') { p.dx = x; p.dy = y; d.ops.shift(); }
  else if (op === 'foe') { d.foe = [x, y]; if (!b || Math.abs(b.x - x) < 1.2) d.ops.shift(); }
  else if (op === 'boom') { if (!orbs.length && !flames.size) d.ops.shift(); }
  else if (d.t > d.most || (d.t > d.least && !utter)) { if (op) d.ops.shift(); else nextPart(); }
  if (!demo) return;
  const bx = Math.max(view.l + 52, 76), by = view.h * .6, s = d.dir || [0, 0];
  stick = { id: -1, bx, by, x: bx + s[0] * 30, y: by + s[1] * 30, dir: d.dir };
}
// Güçlerin resimleri; 1 birim genişlikte
function powerIcon(g, type) {
  disc(g, 0, 0, .5, .5, '#fff4dc');
  disc(g, 0, 0, .43, .43, { orb: '#d9632a', range: '#c23a7e', speed: '#1f8f86', shield: '#4a5fd0', life: '#b3263f', points: '#8a6410' }[type]);
  if (type === 'orb') { disc(g, 0, 0, .18, .18, '#ffd98a'); g.fillStyle = '#fff'; g.fillRect(.17, -.3, .07, .23); g.fillRect(.09, -.22, .23, .07); }
  else if (type === 'range') { g.fillStyle = '#fff'; g.fillRect(-.31, -.055, .62, .11); g.fillRect(-.055, -.31, .11, .62); }
  else if (type === 'speed') for (const x of [-.25, .02]) poly(g, [[x, -.22], [x + .25, 0], [x, .22]], '#fff');
  else if (type === 'life') heart(g, 0, 0, .2, '#fff');
  else if (type === 'shield') poly(g, [[0, -.3], [.25, -.19], [.21, .1], [0, .31], [-.21, .1], [-.25, -.19]], '#fff');
  else poly(g, Array.from({ length: 10 }, (_, i) => { const a = i * .6283 - 1.5708, q = i % 2 ? .13 : .31; return [Math.cos(a) * q, Math.sin(a) * q]; }), '#ffd98a');
}
function drawPowers(g, w, h) { // altı güç yan yana; anlatılan büyür
  const now = demo.part - FIRST_POWER, gap = Math.min(62, w * .075), y = h * .86 - 42;
  if (now < 0 || now >= POWERS.length) return;
  g.fillStyle = 'rgba(7,4,15,.88)'; g.fillRect(w / 2 - gap * 3.2, y - 36, gap * 6.4, 79);
  POWERS.forEach((type, i) => {
    g.save(); g.translate(w / 2 + (i - 2.5) * gap, y); g.globalAlpha = i === now ? 1 : i < now ? .75 : .35;
    const s = i === now ? 58 : 34; g.scale(s, s); powerIcon(g, type); g.restore();
  });
}
function drawDemo(g, w, h) {
  if (demo.part === DEMO.length - 1) typeof FILMS === 'undefined' ? drawScene(g, w, h, 'map', demo.t) : FILMS.map.draw(g, w, h, demo.t);
  else if (touch) { // parmak izi: nereye dokunulacağını gösterir
    const f = (x, y, on) => { g.globalAlpha = on ? .95 : .4; g.fillStyle = '#fff4dc'; g.strokeStyle = '#2a1605'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 13, 13, 19, 0, 0, 6.2832); g.fill(); g.stroke(); g.globalAlpha = 1; };
    f(stick.x, stick.y, demo.dir); f(w - Math.max(view.r + 50, 72), h * .68 + (demo.tap > 0 ? 0 : 12), demo.tap > 0);
  }
  drawPowers(g, w, h);
  g.fillStyle = demo.part === DEMO.length - 1 ? '#07040f' : 'rgba(7,4,15,.88)'; g.fillRect(0, h * .86, w, h * .14 + 1);
  caption(g, demoLine(), w, h);
}

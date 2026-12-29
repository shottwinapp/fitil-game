'use strict';
/* ---------- Ses ve müzik: dosya yok, hepsi burada bestelenip üretilir ---------- */
let audio, songBus = null;
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return Promise.resolve();
  audio ||= new AC();
  return audio.state === 'running' ? Promise.resolve() : audio.resume().catch(() => {});
}

const VOICES = {
  pluck: { type: 'triangle', attack: .005, hold: 0, cut: 5000 },
  lead: { type: 'square', attack: .015, hold: .6, cut: 2200 },
  pad: { type: 'sawtooth', attack: .12, hold: .8, cut: 900 },
  bass: { type: 'sawtooth', attack: .008, hold: .4, cut: 420 },
  flute: { type: 'triangle', attack: .04, hold: .75, cut: 2600 },
  horn: { type: 'sawtooth', attack: .03, hold: .7, cut: 1300 },
};

// Nota: [saniye, midi, süre, ses, şiddet]; ses 'drum' ise davul
function newBus(vol) {
  const bus = songBus = audio.createGain();
  bus.gain.value = vol; bus.connect(audio.destination);
  return bus;
}
function playSong(notes) {
  stopSong();
  if (!audio || audio.state !== 'running') return;
  playNotes(newBus(.8), notes, audio.currentTime + .05);
}
let fizz = null; // trampet ve zilin ortak hışırtısı
function fizzAt(bus, t, dur, vol, freq) {
  if (!fizz) { fizz = audio.createBuffer(1, 12000, 24000); const d = fizz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  n.buffer = fizz; f.type = 'highpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  n.connect(f).connect(g).connect(bus); n.start(t, Math.random() * .2); n.stop(t + dur);
}
function playNotes(bus, notes, t0) {
  for (const [at, midi, dur, voice, vol] of notes) {
    if (voice === 'snare' || voice === 'hat') { fizzAt(bus, t0 + at, dur, vol, voice === 'hat' ? 7000 : 1500); continue; }
    const t = t0 + at, o = audio.createOscillator(), g = audio.createGain();
    if (MAKERS[voice]) { voxAt(bus, t, voice, vol); continue; }
    if (voice === 'cry') { cryAt(bus, t, dur, vol); continue; }
    if (voice === 'breath' || voice === 'roar') { // hışırtıdan soluk ve kükreme
      const n = audio.createBufferSource(), b = n.buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate), d = b.getChannelData(0), f = audio.createBiquadFilter();
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      f.type = 'bandpass'; f.Q.value = voice === 'roar' ? 2.5 : 1.2;
      f.frequency.setValueAtTime(midi, t); f.frequency.linearRampToValueAtTime(midi * (voice === 'roar' ? .45 : .7), t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35); g.gain.linearRampToValueAtTime(.0001, t + dur);
      n.connect(f).connect(g).connect(bus); n.start(t);
      if (voice === 'breath') continue;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(42, t + dur); o.connect(f);
    } else if (voice === 'drum') {
      o.type = 'sine';
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(bus);
    } else {
      const v = VOICES[voice], lp = audio.createBiquadFilter();
      o.type = v.type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      lp.type = 'lowpass'; lp.frequency.value = v.cut;
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + v.attack);
      if (v.hold) g.gain.setValueAtTime(vol, t + Math.max(v.attack, dur * v.hold));
      g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(lp).connect(g).connect(bus);
    }
    o.start(t); o.stop(t + dur + .02);
  }
}
function stopSong() {
  if (!songBus) return;
  const bus = songBus; songBus = null;
  bus.gain.setTargetAtTime(0, audio.currentTime, .06);
  setTimeout(() => bus.disconnect(), 400);
}

function songKidnap() {
  const n = [];
  // Sakin gece: hafif ninni
  [62, 66, 69, 74, 73, 69, 66, 69, 67, 71, 74, 78, 76, 74, 71, 69].forEach((m, i) => n.push([i * .25, m, .7, 'pluck', .16]));
  // Kaçırılma: hızlanan bas, yükselen gergin akorlar
  const run = [38, 38, 45, 38, 44, 38, 43, 42];
  for (let i = 0; i < 28; i++) {
    n.push([4 + i * .2, run[i % 8], .22, 'bass', .3]);
    if (i % 2 === 0) n.push([4 + i * .2, 0, .16, 'drum', .5]);
  }
  [[62, 65, 68], [63, 66, 69], [65, 68, 71], [66, 69, 72]].forEach((c, i) => c.forEach(m => n.push([4 + i * 1.4, m, 1.35, 'pad', .1])));
  [80, 79, 77, 74, 81, 80, 77, 75].forEach((m, i) => n.push([4.1 + i * .7, m, .34, 'lead', .06]));
  // Yemin: kararlı, yükselen ezgi
  [[62, .3], [62, .15], [65, .45], [69, .6], [67, .3], [65, .3], [64, .3], [67, .6], [69, 1.4]]
    .reduce((t, [m, d]) => { n.push([t, m, d * 1.05, 'lead', .09], [t, m - 12, d, 'pluck', .16]); return t + d; }, 9.6);
  [[38, 57, 62, 65], [34, 58, 62, 65], [36, 55, 60, 64], [38, 57, 62, 66]].forEach((c, i) =>
    c.forEach((m, j) => n.push([9.6 + i * 1.05, m, i === 3 ? 1.5 : 1.05, j ? 'pad' : 'bass', j ? .07 : .25])));
  for (let i = 0; i < 14; i++) n.push([9.6 + i * .3, 0, .18, 'drum', i % 2 ? .25 : .5]);
  return n;
}

function songClimb(up) {
  const n = [];
  [[52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66], [55, 62, 67, 71]].forEach((c, b) => {
    for (let i = 0; i < 6; i++) n.push([b * 1.2 + i * .2, c[[0, 1, 2, 3, 2, 1][i]] + up, .3, 'pluck', .16]);
    n.push([b * 1.2, c[0] - 12 + up, 1.1, 'bass', .24]);
    for (let i = 0; i < (up ? 6 : 3); i++) n.push([b * 1.2 + i * (up ? .2 : .4), 0, .14, 'drum', .38]);
  });
  [[64, .4], [67, .2], [71, .6], [72, .4], [71, .2], [67, .6], [69, .4], [74, .2], [78, .6], [79, 1.3]]
    .reduce((t, [m, d]) => { n.push([t, m + up, d, 'lead', .08]); return t + d; }, 0);
  return n;
}

function songMap() { // soluk soluğa başlangıç, yol ezgisi, ejderhanın kükremesi
  const n = [];
  if (trip.from) return songClimb(0);
  for (let i = 0; i < 3; i++) n.push([.1 + i * .785, 1500, .34, 'breath', .22], [.5 + i * .785, 900, .3, 'breath', .14]);
  [[50, 57, 62, 65], [48, 55, 60, 64], [46, 53, 58, 62], [45, 52, 57, 61], [50, 57, 62, 66], [55, 62, 67, 71]].forEach((c, b) => {
    const t = 2.3 + b * 1.4;
    for (let i = 0; i < 7; i++) n.push([t + i * .2, c[[0, 1, 2, 3, 2, 1, 2][i]], .3, 'pluck', .15]);
    n.push([t, c[0] - 12, 1.3, 'bass', .22], [t, 0, .15, 'drum', .4], [t + .7, 0, .15, 'drum', .3]);
  });
  [[74, .7], [77, .35], [76, .35], [72, .7], [76, .7], [74, 1.4]].reduce((t, [m, d]) => { n.push([t, m, d, 'lead', .07]); return t + d; }, 2.3);
  n.push([6.1, 420, 1.5, 'roar', .5]);
  [[78, .35], [79, .35], [81, .7], [78, .7], [79, 1.3]].reduce((t, [m, d]) => { n.push([t, m, d, 'lead', .08]); return t + d; }, 7.9);
  return n;
}

function songReunion() {
  const n = [], beat = .3;
  const chords = [[43, 59, 62], [48, 60, 64], [43, 59, 62], [50, 57, 66], [40, 59, 64], [48, 60, 64], [50, 57, 66], [43, 59, 62],
    [48, 60, 64], [43, 59, 62], [50, 57, 66], [40, 59, 64], [48, 60, 64], [50, 57, 66], [43, 59, 62]];
  const tune = [[71, 1], [74, 1], [79, 1], [76, 2], [72, 1], [74, 1], [71, 1], [67, 1], [69, 3], [71, 1], [76, 1], [79, 1], [84, 2], [79, 1],
    [78, 1], [76, 1], [74, 1], [79, 3], [76, 1], [79, 1], [84, 1], [83, 2], [79, 1], [81, 1], [78, 1], [74, 1], [76, 3],
    [84, 1], [83, 1], [81, 1], [78, 1], [81, 1], [86, 1], [91, 5]];
  chords.forEach(([b, x, y], i) => {
    const t = i * beat * 3;
    n.push([t, b, .8, 'bass', .22], [t, 0, .15, 'drum', .3]);
    for (const k of [1, 2]) n.push([t + k * beat, x, .25, 'pluck', .11], [t + k * beat, y, .25, 'pluck', .11]);
  });
  tune.reduce((t, [m, d]) => { n.push([t, m, d * beat * 1.1, 'pluck', .24], [t, m - 12, d * beat, 'lead', .04]); return t + d * beat; }, 0);
  return n;
}

/* ---------- Sahneler: oyun içinde canlı çizilir. Dünya 9 birim yüksek, x=0 ortada ---------- */
const mix = (a, b, p) => a + (b - a) * p;
const ease = (t, from, to) => { const p = Math.max(0, Math.min(1, (t - from) / (to - from))); return p * p * (3 - 2 * p); };
const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };

function heart(g, x, y, s, color) {
  g.beginPath(); g.moveTo(x, y + s);
  g.bezierCurveTo(x - s * 1.6, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .3);
  g.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.6, y - s * .1, x, y + s);
  g.fillStyle = color; g.fill();
}

const SCENES = { // end: bölüm filminin bittiği, başlama tuşunun çıktığı an
  ...STAGE_FILMS,
  stage2: { dur: Infinity, end: 7, song: songPeaks, draw: cinePeaks, at: [0, 2.6] },
  map: { dur: Infinity, song: songMap, draw: cineMap, line: mapLine },
  intro: {
    dur: 14, song: songKidnap, draw: cineKidnap,
    at: [0, 4, 7, 9.6],
  },
  fall: { dur: 6.4, song: songFall, draw: cineFall, at: [0, 3.1] },
  climb1: { dur: 5, song: () => songClimb(0), draw: cineFirst, at: [0] },
  climb2: { dur: 5, song: () => songClimb(3), draw: cineSecond, at: [0] },
  finale: {
    dur: 14, song: songReunion, draw: cineReunion,
    at: [0, 2.6, 5, 9],
  },
};

const SCENE_TOP = .35, SCENE_TALL = 8.5; // ekranda görünen dünya: çizimler bunun biraz dışına da taşar
function scenePic(g, w, h, name, t) { // yalnızca resim, bütün ekranı doldurur
  const u = h / SCENE_TALL;
  g.save();
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.translate(w / 2, -SCENE_TOP * u); g.scale(u, u);
  SCENES[name].draw(g, w / u, t);
  g.restore();
}
function drawScene(g, w, h, name, t, pad) { // resim, üstte yazı, açılış ve kapanış kararması. Yazının alt kenarını döndürür
  const s = SCENES[name];
  scenePic(g, w, h, name, t);
  const y = caption(g, s.line ? s.line(t) : TXT[name][s.at.filter(a => a <= t).length - 1], w, h, pad);
  const fade = Math.max(1 - t / .4, (t - s.dur + .5) / .5, 0);
  if (fade) { g.globalAlpha = Math.min(1, fade); g.fillStyle = '#07040f'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  return y;
}

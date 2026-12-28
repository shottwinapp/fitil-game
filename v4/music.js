'use strict';
/* Bölüm müzikleri: her bölümün kendi makamı, hızı, vuruşu ve ezgisi var. Oyun sürerken ölçü ölçü çalınır.
   n: ölçüdeki adım, beat: vuruştaki adım, ch: ölçülerin akoru, tune: "basamak.adım" ("-" sus); arp ve bass'ta sayı akorun sesi; k davul, s trampet, h zil */
const MODES = { major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11], dorian: [0, 2, 3, 5, 7, 9, 10], hijaz: [0, 1, 4, 5, 7, 8, 10], phrygian: [0, 1, 3, 5, 7, 8, 10] };
const TRACKS = [
  { // yılan oynatıcı
    bpm: 112, n: 16, beat: 4, mode: 'hijaz', root: 62, ch: [0, 0, 1, 0, 0, 3, 1, 0], voice: 'flute',
    tune: ['4.4 5.2 4.2 3.2 2.2 3.4', '4.2 3.2 2.2 1.2 0.8', '1.2 2.2 3.2 4.2 5.4 4.4', '3.2 2.2 1.4 0.8', '7.4 6.2 5.2 4.8', '5.2 4.2 3.2 5.2 4.8', '3.2 4.2 3.2 2.2 1.2 2.2 1.4', '0.12 -.4'],
    arp: '0.2.1.2.0.2.1.2.', bass: '0.....2.0...2...', k: 'x..x..x.x..x..x.', h: '..x...x...x...x.' },
  { // kayalıkların üstünde süzülüş
    bpm: 132, n: 12, beat: 4, mode: 'lydian', root: 62, ch: [0, 1, 0, 4, 5, 3, 1, 4], voice: 'horn', pad: true,
    tune: ['4.8 7.4', '8.10 7.2', '4.4 5.4 7.4', '6.12', '9.8 8.4', '7.8 5.4', '8.4 7.4 5.4', '4.12'],
    arp: '0.1.2.3.2.1.', bass: '0.......2...', k: 'x...........', h: '....x...x...' },
  { // akan su
    bpm: 92, n: 12, beat: 3, mode: 'major', root: 60, ch: [0, 5, 3, 4, 0, 5, 1, 4], voice: 'pluck', pad: true,
    tune: ['4.3 2.3 4.3 7.3', '5.6 4.6', '3.3 5.3 7.3 5.3', '4.9 -.3', '7.3 9.3 8.3 7.3', '5.6 7.6', '3.3 4.3 5.3 8.3', '6.6 4.6'],
    arp: '012321012321', bass: '0.....2.....', k: 'x...........', h: '' },
  { // salına salına yürüyen dayı
    bpm: 104, n: 16, beat: 4, mode: 'major', root: 65, ch: [0, 0, 4, 4, 0, 3, 4, 0], voice: 'lead', stab: '....x.......x...',
    tune: ['0.2 0.2 2.2 4.2 4.4 2.4', '0.2 2.2 1.2 0.2 2.8', '1.2 1.2 3.2 6.2 5.4 3.4', '4.2 3.2 2.2 1.2 4.8', '0.2 0.2 2.2 4.2 7.4 4.4', '5.2 7.2 5.2 3.2 5.8', '4.3 5.1 4.2 3.2 1.4 -1.4', '0.4 -.4 0.4 -.4'],
    arp: '', bass: '0.......2.......', k: 'x.......x.......', s: '....x.......x.x.', h: '' },
  { // orman davulları
    bpm: 120, n: 16, beat: 4, mode: 'minor', root: 57, ch: [0, 0, 6, 0, 0, 3, 6, 0], voice: 'horn',
    tune: ['0.3 0.1 2.4 3.2 2.2 0.4', '4.6 3.2 2.8', '1.3 1.1 3.4 4.2 3.2 1.4', '2.4 0.4 -.8', '7.3 7.1 6.4 4.2 6.2 7.4', '5.6 4.2 3.8', '4.2 3.2 1.2 3.2 1.8', '0.12 -.4'],
    arp: '', bass: '0..0..0...0.0...', k: 'x.xx..x.x.xx..x.', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
  { // mehtap, uzaktan ezgi
    bpm: 84, n: 16, beat: 4, mode: 'harmonic', root: 57, ch: [0, 0, 3, 0, 5, 3, 4, 4], voice: 'flute', pad: true,
    tune: ['7.12 6.4', '4.16', '8.8 7.8', '4.16', '9.8 8.4 7.4', '5.16', '6.8 8.8', '6.4 5.4 4.8'],
    arp: '0...1...2...3...', bass: '0.........2.....', k: 'x.............x.', h: '........x.......' },
  { // muhafız marşı
    bpm: 108, n: 16, beat: 4, mode: 'minor', root: 60, ch: [0, 0, 4, 0, 3, 0, 4, 0], voice: 'horn',
    tune: ['4.3 4.1 4.4 2.4 0.4', '2.3 3.1 4.8 -.4', '6.3 6.1 6.4 4.4 1.4', '4.3 3.1 2.8 -.4', '5.3 5.1 7.4 5.4 3.4', '4.4 2.4 0.8', '1.3 2.1 3.4 1.4 6.4', '0.12 -.4'],
    arp: '', bass: '0...2...0...2...', k: 'x.......x.......', s: 'x..xx.x.x..xx.xx', h: '' },
  { // şövalye şöleni
    bpm: 100, n: 12, beat: 3, mode: 'dorian', root: 62, ch: [0, 6, 0, 4, 0, 6, 4, 0], voice: 'pluck', double: 'flute',
    tune: ['0.2 2.1 4.3 4.2 3.1 4.3', '6.2 5.1 4.3 3.6', '4.2 5.1 7.3 6.2 5.1 4.3', '4.2 2.1 1.9', '7.3 7.2 8.1 9.3 7.3', '8.2 6.1 4.3 6.6', '5.2 4.1 3.3 2.2 1.1 -1.3', '0.9 -.3'],
    arp: '0.21.20.21.2', bass: '0..2..0..2..', k: 'x..x.xx..x.x', h: '..x..x..x..x' },
  { // ocak
    bpm: 138, n: 16, beat: 4, mode: 'phrygian', root: 64, ch: [0, 0, 1, 0, 0, 3, 1, 6], voice: 'lead', pad: true,
    tune: ['0.6 1.6 3.4', '4.12 3.4', '5.6 4.6 3.4', '1.12 0.4', '7.6 8.6 7.4', '5.8 4.8', '3.4 4.4 5.4 3.4', '1.8 0.8'],
    arp: '', bass: '0.00.00.0.00.0.0', k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
  { // Son nefes: her turda yarım ses yükselir, Baba Ejderha yoruldukça hızlanır
    bpm: 166, n: 16, beat: 4, mode: 'harmonic', root: 62, ch: [0, 0, 5, 5, 3, 3, 4, 4, 0, 2, 5, 3, 0, 5, 4, 4], voice: 'lead', double: 'horn', pad: true, climb: 4,
    tune: ['0.2 2.2 4.4 7.4 6.4', '7.6 8.2 9.8', '9.2 8.2 7.4 5.4 7.4', '8.12 7.4', '5.2 7.2 8.4 10.4 8.4', '9.6 8.2 7.8', '6.4 8.4 10.4 8.4', '11.16',
      '11.6 9.2 7.8', '9.6 8.2 7.4 4.4', '12.6 11.2 9.8', '10.4 9.4 8.4 7.4', '11.6 9.2 11.4 14.4', '12.8 9.8', '11.2 10.2 8.2 10.2 8.2 6.2 8.2 6.2', '4.2 6.2 8.2 10.2 11.8'],
    arp: '0121012101210123', bass: '0.000.000.002.10', k: 'x..x..x.x..x..x.', s: '....x.......x.xx', h: 'x.x.x.x.x.x.x.x.' },
  { // en zor oyun
    bpm: 152, n: 16, beat: 4, mode: 'hijaz', root: 64, ch: [0, 1, 0, 1, 3, 2, 1, 0], voice: 'lead', double: 'flute', climb: 3,
    tune: ['0.2 1.2 2.4 4.4 2.4', '5.6 4.2 3.8', '4.2 5.2 7.4 5.4 4.4', '5.2 4.2 3.2 2.2 1.8', '7.4 8.2 7.2 5.4 7.4', '9.6 8.2 6.8', '8.2 7.2 5.2 7.2 5.2 4.2 3.4', '2.2 1.2 0.12'],
    arp: '0.12.10.12.10.21', bass: '0..00..00..00.2.', k: 'x..x..x.x..x..xx', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.' },
];
const pitchOf = (m, d) => MODES[m][(d % 7 + 7) % 7] + 12 * Math.floor(d / 7);
function trackBar(track, bar, heat = 0) { // bir ölçünün notaları ve saniyesi; heat 0-2 heyecan
  const q = track, i = bar % q.ch.length, loop = Math.floor(bar / q.ch.length), st = 60 / (q.bpm * (1 + heat * .07)) / q.beat, base = q.root + (q.climb ? loop % q.climb : 0), out = [];
  const tone3 = k => pitchOf(q.mode, q.ch[i] + [0, 2, 4, 7][k]), each = (s, f) => [...s || ''].forEach((c, j) => { if (c !== '.') f(j * st, c); });
  let at = 0;
  for (const w of q.tune[i].split(' ')) {
    const cut = w.lastIndexOf('.'), d = w.slice(0, cut), len = +w.slice(cut + 1);
    if (d !== '-') { const m = base + pitchOf(q.mode, +d); out.push([at * st, m, len * st * .95, q.voice, q.voice === 'lead' ? .045 : q.voice === 'horn' ? .06 : .1]); if (q.double) out.push([at * st, m - 12, len * st * .95, q.double, .05]); if (heat > 1) out.push([at * st, m + 12, len * st * .9, 'flute', .035]); }
    at += len;
  }
  each(q.arp, (t, c) => out.push([t, base + tone3(+c), st * 2, 'pluck', .05]));
  each(q.bass, (t, c) => out.push([t, base - 24 + tone3(+c), st * 1.9, 'bass', .13]));
  each(q.stab, t => [0, 1, 2].forEach(k => out.push([t, base - 12 + tone3(k), st * 1.6, 'pluck', .06])));
  if (q.pad) [0, 1, 2].forEach(k => out.push([0, base - 12 + tone3(k), q.n * st, 'pad', .018]));
  each(q.k, t => out.push([t, 0, .15, 'drum', .3])); each(q.s, t => out.push([t, 0, .13, 'snare', .11]));
  each(heat ? 'x'.repeat(q.n) : q.h, t => out.push([t, 0, .045, 'hat', .05]));
  return { notes: out, long: q.n * st, steps: at };
}

let band = null; // çalan bölüm müziği {floor, bar, at, bus}
const heatOf = () => { const b = foes.find(o => o.type === 'father'); return Math.max(timeLeft <= 30 ? 1 : 0, b && !b.den ? (b.hp > 4 ? 0 : b.hp > 2 ? 1 : 2) : 0); };
function bandStep() { // her karede: çalınacak sıradaki ölçü yaklaşınca hazırlanır
  if (mode !== 'play' || !conf.music || !audio || audio.state !== 'running') return;
  if (!band || band.floor !== floor || band.bus !== songBus) { stopSong(); band = { floor, bar: 0, at: audio.currentTime + .15, bus: newBus(.6) }; }
  if (band.at < audio.currentTime) band.at = audio.currentTime + .05; // telefon takıldıysa yetişmeye çalışma
  if (band.at > audio.currentTime + .4) return;
  const { notes, long } = trackBar(TRACKS[floor], band.bar++, heatOf());
  playNotes(band.bus, notes, band.at); band.at += long;
}
function bandStop() { if (band && band.bus === songBus) stopSong(); band = null; }

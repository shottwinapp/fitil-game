'use strict';
/* Savaş Zamanı'nın sayfaları: seçenekler, rakip ve harita seçimi, turnuva tablosu, sonuç */
const WARS = { // cols: sonuç tablosunun başlıkları; why: nasıl elendi
  tr: { me: 'Karakterin', war: 'Savaş Zamanı', solo: 'Tüm hayvanlar içinde tek başıma', duel: 'Bire bir', cup: 'Turnuva', rival: 'Kendine rakip seç', field: 'Savaş ortamı seç', any: 'Rastgele', mix: 'Ortaya karışık', fight: 'Savaş!', two: '2’li', four: '4’lü', win: '{n} kazandı!', draw: 'Berabere!', again: 'Tekrar savaş', other: 'Başka rakip', next: 'Devam', quarter: 'Çeyrek final', semi: 'Yarı final', final: 'Final', first: 'İlk tur', champ: 'Şampiyon: {n}', fresh: 'Yeni turnuva', hint: 'Rakiplerini bombala, son kalan kazanır!', rain: 'Süre bitti, ateş yağıyor!', watch: 'Elendin, savaş sürüyor…', cols: ['Bomba', 'Kutu', 'Hayvan', 'Güç', 'Süre'], why: { self: 'Kendi bombası', bomb: 'Yakan: {n}', beast: 'Hayvan yakaladı', fire: 'Ateşte yandı' } },
  en: { me: 'Your character', war: 'Battle Time', solo: 'Alone among all the animals', duel: 'One on one', cup: 'Tournament', rival: 'Choose your rival', field: 'Choose the battlefield', any: 'Random', mix: 'Mixed grill', fight: 'Fight!', two: '2 players', four: '4 players', win: '{n} wins!', draw: 'It’s a draw!', again: 'Fight again', other: 'Another rival', next: 'Continue', quarter: 'Quarter-final', semi: 'Semi-final', final: 'Final', first: 'First round', champ: 'Champion: {n}', fresh: 'New tournament', hint: 'Bomb your rivals, the last one standing wins!', rain: 'Time is up, fire is raining!', watch: 'You are out, the battle goes on…', cols: ['Bombs', 'Boxes', 'Animals', 'Powers', 'Time'], why: { self: 'Own bomb', bomb: 'Beaten by {n}', beast: 'Caught by an animal', fire: 'Burnt by fire' } },
  de: { me: 'Deine Figur', war: 'Kampfzeit', solo: 'Allein unter allen Tieren', duel: 'Eins gegen eins', cup: 'Turnier', rival: 'Wähle deinen Gegner', field: 'Wähle den Kampfplatz', any: 'Zufall', mix: 'Bunt gemischt', fight: 'Kampf!', two: 'Zu zweit', four: 'Zu viert', win: '{n} gewinnt!', draw: 'Unentschieden!', again: 'Noch ein Kampf', other: 'Anderer Gegner', next: 'Weiter', quarter: 'Viertelfinale', semi: 'Halbfinale', final: 'Finale', first: 'Erste Runde', champ: 'Sieger: {n}', fresh: 'Neues Turnier', hint: 'Sprenge deine Gegner, der Letzte gewinnt!', rain: 'Zeit um, es regnet Feuer!', watch: 'Du bist raus, der Kampf geht weiter…', cols: ['Bomben', 'Kisten', 'Tiere', 'Kräfte', 'Zeit'], why: { self: 'Eigene Bombe', bomb: 'Besiegt von {n}', beast: 'Von einem Tier erwischt', fire: 'Im Feuer verbrannt' } },
  fr: { me: 'Ton personnage', war: 'L’heure du combat', solo: 'Seul parmi tous les animaux', duel: 'Un contre un', cup: 'Tournoi', rival: 'Choisis ton rival', field: 'Choisis le terrain', any: 'Au hasard', mix: 'Grand mélange', fight: 'Combat !', two: 'À 2', four: 'À 4', win: '{n} gagne !', draw: 'Égalité !', again: 'Rejouer le combat', other: 'Autre rival', next: 'Continuer', quarter: 'Quart de finale', semi: 'Demi-finale', final: 'Finale', first: 'Premier tour', champ: 'Champion : {n}', fresh: 'Nouveau tournoi', hint: 'Fais sauter tes rivaux, le dernier debout gagne !', rain: 'Temps écoulé, il pleut du feu !', watch: 'Éliminé, le combat continue…', cols: ['Bombes', 'Caisses', 'Animaux', 'Pouvoirs', 'Temps'], why: { self: 'Sa propre bombe', bomb: 'Battu par {n}', beast: 'Pris par un animal', fire: 'Brûlé par le feu' } },
  es: { me: 'Tu personaje', war: 'Hora de luchar', solo: 'Solo entre todos los animales', duel: 'Uno contra uno', cup: 'Torneo', rival: 'Elige a tu rival', field: 'Elige el campo', any: 'Al azar', mix: 'Todo mezclado', fight: '¡A luchar!', two: 'De 2', four: 'De 4', win: '¡Gana {n}!', draw: '¡Empate!', again: 'Luchar otra vez', other: 'Otro rival', next: 'Continuar', quarter: 'Cuartos de final', semi: 'Semifinal', final: 'Final', first: 'Primera ronda', champ: 'Campeón: {n}', fresh: 'Nuevo torneo', hint: '¡Bombardea a tus rivales, gana el último en pie!', rain: '¡Se acabó el tiempo, llueve fuego!', watch: 'Eliminado, la lucha sigue…', cols: ['Bombas', 'Cajas', 'Animales', 'Poderes', 'Tiempo'], why: { self: 'Su propia bomba', bomb: 'Vencido por {n}', beast: 'Atrapado por un animal', fire: 'Quemado por el fuego' } },
  pt: { me: 'A tua personagem', war: 'Hora da batalha', solo: 'Sozinho entre todos os animais', duel: 'Um contra um', cup: 'Torneio', rival: 'Escolhe o teu rival', field: 'Escolhe o campo', any: 'Ao acaso', mix: 'Tudo misturado', fight: 'Lutar!', two: 'De 2', four: 'De 4', win: '{n} venceu!', draw: 'Empate!', again: 'Lutar outra vez', other: 'Outro rival', next: 'Continuar', quarter: 'Quartos de final', semi: 'Meia-final', final: 'Final', first: 'Primeira ronda', champ: 'Campeão: {n}', fresh: 'Novo torneio', hint: 'Bombardeia os rivais, ganha o último de pé!', rain: 'Acabou o tempo, chove fogo!', watch: 'Foste eliminado, a luta continua…', cols: ['Bombas', 'Caixas', 'Animais', 'Poderes', 'Tempo'], why: { self: 'A própria bomba', bomb: 'Vencido por {n}', beast: 'Apanhado por um animal', fire: 'Queimado pelo fogo' } },
  it: { me: 'Il tuo personaggio', war: 'È ora di lottare', solo: 'Da solo tra tutti gli animali', duel: 'Uno contro uno', cup: 'Torneo', rival: 'Scegli il rivale', field: 'Scegli il campo', any: 'A caso', mix: 'Tutto mischiato', fight: 'Si lotta!', two: 'In 2', four: 'In 4', win: 'Vince {n}!', draw: 'Pareggio!', again: 'Lotta ancora', other: 'Altro rivale', next: 'Continua', quarter: 'Quarti di finale', semi: 'Semifinale', final: 'Finale', first: 'Primo turno', champ: 'Campione: {n}', fresh: 'Nuovo torneo', hint: 'Bombarda i rivali, vince l’ultimo in piedi!', rain: 'Tempo scaduto, piove fuoco!', watch: 'Sei fuori, la lotta continua…', cols: ['Bombe', 'Casse', 'Animali', 'Poteri', 'Tempo'], why: { self: 'La sua bomba', bomb: 'Battuto da {n}', beast: 'Preso da un animale', fire: 'Bruciato dal fuoco' } },
  nl: { me: 'Jouw personage', war: 'Tijd voor strijd', solo: 'Alleen tussen alle dieren', duel: 'Eén tegen één', cup: 'Toernooi', rival: 'Kies je tegenstander', field: 'Kies het strijdveld', any: 'Willekeurig', mix: 'Alles door elkaar', fight: 'Vechten!', two: 'Met 2', four: 'Met 4', win: '{n} wint!', draw: 'Gelijkspel!', again: 'Nog een keer', other: 'Andere tegenstander', next: 'Verder', quarter: 'Kwartfinale', semi: 'Halve finale', final: 'Finale', first: 'Eerste ronde', champ: 'Kampioen: {n}', fresh: 'Nieuw toernooi', hint: 'Bombardeer je rivalen, de laatste wint!', rain: 'Tijd is om, het regent vuur!', watch: 'Je ligt eruit, de strijd gaat door…', cols: ['Bommen', 'Kisten', 'Dieren', 'Krachten', 'Tijd'], why: { self: 'Eigen bom', bomb: 'Verslagen door {n}', beast: 'Gepakt door een dier', fire: 'Verbrand door vuur' } },
  ru: { me: 'Твой герой', war: 'Время битвы', solo: 'Один среди всех зверей', duel: 'Один на один', cup: 'Турнир', rival: 'Выбери соперника', field: 'Выбери поле боя', any: 'Случайно', mix: 'Всё вперемешку', fight: 'В бой!', two: 'По 2', four: 'По 4', win: 'Победитель: {n}!', draw: 'Ничья!', again: 'Ещё бой', other: 'Другой соперник', next: 'Дальше', quarter: 'Четвертьфинал', semi: 'Полуфинал', final: 'Финал', first: 'Первый круг', champ: 'Чемпион: {n}', fresh: 'Новый турнир', hint: 'Взрывай соперников, побеждает последний!', rain: 'Время вышло, идёт огненный дождь!', watch: 'Ты выбыл, бой продолжается…', cols: ['Бомбы', 'Ящики', 'Звери', 'Силы', 'Время'], why: { self: 'Своя бомба', bomb: 'Победил {n}', beast: 'Поймал зверь', fire: 'Сгорел в огне' } },
};
const WAR = () => WARS[tongue] || WARS.en;
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const rivals = () => FIGHTERS.filter(id => id !== myFighter());

/* ---------- Pencere ---------- */
const warBox = add(document.body, 'div', 'screen'); warBox.id = 'war'; warBox.hidden = true;
let warTurn = 0; // canlı resmi çizen döngünün numarası; sayfa değişince eskisi durur
let choice = { rival: '', place: '' }; // boş: rastgele
let cup = null; // {size, tree, round, place, over}: tree[0] sekiz savaşçı, sonrakiler tur galipleri
function openWar(page, data) {
  warTurn++;
  warBox.textContent = ''; warBox.dataset.page = page; warBox.hidden = false; byId('home').hidden = true;
  const W = WAR(), head = add(warBox, 'div', 'war-head'), back = add(head, 'button', 'war-back', '', () => (page === 'war' ? leaveWar() : openWar('war')));
  back.innerHTML = byId('back').innerHTML; back.setAttribute('aria-label', TXT.back);
  const title = add(head, 'h1', '', { war: W.war, duel: W.duel, size: W.cup, cup: W.cup }[page] || '');
  WAR_PAGES[page](W, add(warBox, 'div', 'war-body'), title, head, data);
}
function closeWar() { warTurn++; warBox.hidden = true; warBox.textContent = ''; byId('home').hidden = mode !== 'menu'; }
function leaveWar() { cup = null; closeWar(); showPage('play'); }
const warResult = r => openWar('result', r);

/* ---------- Resimler ---------- */
function art(parent, w, h, cls, draw) { // iki kat keskin tuval
  const c = add(parent, 'canvas', cls); c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d'); g.scale(2, 2); draw(g, w, h); return c;
}
const JOY = () => ({ ...CALM, smile: 1, open: .35, joy: .8, blush: .5 });
function bust(g, w, h, id, face = { ...CALM, smile: .5 }) { // omuzdan yukarısı
  const k = g.createLinearGradient(0, 0, 0, h), i = FIGHTERS.indexOf(id), tint = [['#ffb45c', '#8a3a5a'], ['#7fd6c8', '#24506e'], ['#b7a2f0', '#4a2f78'], ['#ffd56a', '#8a5428'], ['#f2a0b8', '#6e2c58'], ['#9ed28a', '#2c5a4a'], ['#8cc4f4', '#2f3f7a'], ['#f4a878', '#7a3436'], ['#c9d2ee', '#4a4f7a'], ['#f0d0a0', '#6a4a3a']][Math.max(0, i) % 10];
  k.addColorStop(0, tint[0]); k.addColorStop(1, tint[1]); g.fillStyle = k; g.fillRect(0, 0, w, h);
  const u = Math.min(w / 88, h / 104); g.save(); g.translate(w / 2, h + 134 * u); g.scale(u, u); fighterBig(g, id, { t: 1.2, face, flow: 0 }); g.restore();
}
const unknown = (g, w, h) => { g.fillStyle = '#3a2d63'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd98a'; g.font = `800 ${h * .56}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillText('?', w / 2, h * .7); };
const maps = {}; // haritaların küçük resimleri bir kez çizilir
function mapPic(g, w, h, n) {
  if (!maps[n]) {
    const c = maps[n] = document.createElement('canvas'), q = c.getContext('2d'), was = level, land = LANDS[LEVELS[n].land]; c.width = COLS * 16; c.height = ROWS * 16; q.scale(16, 16);
    level = LEVELS[n]; try { land.ground(q); [[3, 1, 0], [9, 3, 1], [5, 7, 2], [11, 9, 0], [7, 5, 1]].forEach(([x, y, s]) => { if (!isWall(x, y)) { q.save(); q.translate(x, y); land.bush(q, s); q.restore(); } }); } finally { level = was; }
  }
  const m = maps[n], s = Math.max(w / m.width, h / m.height); g.drawImage(m, (w - m.width * s) / 2, (h - m.height * s) / 2, m.width * s, m.height * s);
}
const beast = (g, x, y, s, draw) => { g.save(); g.translate(x - s / 2, y - s); g.scale(s, s); draw(g); g.restore(); };
const CARDS = { // üç seçeneğin resimleri
  duel(g, w, h) { for (const [x, id] of [[0, myFighter()], [w / 2, rivals()[0]]]) { g.save(); g.beginPath(); g.rect(x, 0, w / 2, h); g.clip(); g.translate(x, 0); bust(g, w / 2, h, id, { ...CALM, fierce: .8 }); g.restore(); } g.fillStyle = '#fff4dc'; g.fillRect(w / 2 - 1.5, 0, 3, h); disc(g, w / 2, h * .5, 15, 15, '#d8323f'); g.fillStyle = '#fff'; g.font = '800 13px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('VS', w / 2, h * .5 + 5); },
  cup(g, w, h) { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#8a4f9a'); k.addColorStop(1, '#2f1f58'); g.fillStyle = k; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.save(); g.translate(w / 2, h * .48); g.rotate(i * .5236); g.fillStyle = 'rgba(255,214,120,.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -w * .12); g.lineTo(w, w * .12); g.fill(); g.restore(); } trophy(g, w / 2, h * .52, h * .4); },
};
function trophy(g, x, y, s, metal = ['#fff0b0', '#f6be3c', '#a8641c']) {
  g.save(); g.translate(x, y); g.scale(s, s); const gold = g.createLinearGradient(-.6, 0, .6, 0); gold.addColorStop(0, metal[0]); gold.addColorStop(.45, metal[1]); gold.addColorStop(1, metal[2]);
  g.lineWidth = .14; g.strokeStyle = metal[1]; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * .6, -.5, .28, .3, 0, 0, 6.2832); g.stroke(); }
  g.fillStyle = gold; g.beginPath(); g.moveTo(-.64, -.95); g.lineTo(.64, -.95); g.quadraticCurveTo(.6, .1, .12, .22); g.lineTo(.12, .55); g.lineTo(-.12, .55); g.lineTo(-.12, .22); g.quadraticCurveTo(-.6, .1, -.64, -.95); g.fill();
  box(g, -.4, .52, .8, .16, .05, metal[2]); box(g, -.52, .66, 1.04, .26, .06, '#5a2f4a'); g.fillStyle = '#fff6d8'; g.fillRect(-.44, -.8, .1, .55); g.restore();
}
function cheer(g, w, h, id, t) { // sevinen kazanan, ışınlar ve konfeti
  const u = h / 262;
  const k = g.createRadialGradient(w / 2, h * .5, 0, w / 2, h * .5, h * .8); k.addColorStop(0, '#ffcf7a'); k.addColorStop(.5, '#c4597a'); k.addColorStop(1, '#3f2468'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { g.save(); g.translate(w / 2, h * .55); g.rotate(i * .5236 + t * .15); g.fillStyle = 'rgba(255,244,200,.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(h * 1.4, -h * .17); g.lineTo(h * 1.4, h * .17); g.fill(); g.restore(); }
  disc(g, w / 2, h * .955, u * 54, u * 8, 'rgba(24,10,40,.4)');
  g.save(); g.translate(w / 2, h * .95 - Math.abs(Math.sin(t * 4)) * u * 9); g.scale(u, u); fighterBig(g, id, { t, pose: 'cheer', face: JOY(), flow: Math.sin(t * 2) * .12, head: Math.sin(t * 4) * .05 }); g.restore();
  for (let i = 0; i < 40; i++) { const y = (rnd(i) + t * (.12 + rnd(i + 50) * .16)) % 1.1; g.save(); g.translate(rnd(i + 9) * w + Math.sin(t * 2 + i) * 8, y * h - 6); g.rotate(t * 3 + i); g.fillStyle = ['#ffd34f', '#7fe6d8', '#ff7a8c', '#b9a2ff', '#fff'][i % 5]; g.fillRect(-3, -1.8, 6, 3.6); g.restore(); }
}
function party(c, w, h, id) { // kazananın canlı resmi
  const turn = warTurn, g = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
  const step = now => { if (turn !== warTurn) return; g.setTransform(2, 0, 0, 2, 0, 0); cheer(g, w, h, id, still ? 1.2 : (now - t0) / 1000); if (!still) requestAnimationFrame(step); };
  step(t0);
}

/* ---------- Turnuva ---------- */
function newCup(size) { // oyuncu hep ilk sırada; ötekiler her seferinde rastgele
  cup = { size, round: 0, over: false, tree: [[myFighter(), ...shuffle(rivals()).slice(0, 7)], ...(size === 4 ? [2, 1] : [4, 2, 1]).map(n => Array(n).fill(null))] };
  cup.place = Math.floor(Math.random() * ARENA);
  openWar('cup');
}
const cupStage = () => 2 - (cup.tree.length - 2 - cup.round) * (cup.size === 4 ? 2 : 1); // rakipler yarı finalde ve finalde zorlaşır
const cupGroup = r => cup.size === 4 && !r ? 4 : 2;
function cupNext(winner, stats) { // oyuncunun savaşı bitti: öteki savaşların galipleri de belli olur
  const play = (r, i) => { const n = cupGroup(r); cup.tree[r + 1][i] = pickOne(cup.tree[r].slice(i * n, i * n + n)); };
  const r = cup.round; cup.tree[r + 1][0] = winner;
  for (let i = 1; i < cup.tree[r + 1].length; i++) play(r, i);
  if (cup.size === 4 && !r) cup.second = [stats[1].id, pickOne(cup.tree[0].slice(4).filter(id => id !== cup.tree[1][1]))]; // ilk turda ikinci kalanlar
  cup.round++;
  if (winner !== myFighter()) while (cup.round < cup.tree.length - 1) { for (let i = 0; i < cup.tree[cup.round + 1].length; i++) play(cup.round, i); cup.round++; }
  cup.over = cup.round === cup.tree.length - 1;
  const was = cup.place; cup.place = pickOne([...Array(ARENA).keys()].filter(n => n !== was));
  const top = cup.over && cupPodium();
  if (top && top.flat().includes(myFighter())) openWar('podium', { top, next: 'cup' }); else openWar('cup');
}
const cupName = (W, r) => [W.final, W.semi, W.quarter][cup.tree.length - 2 - r] && (cup.size === 4 && !r ? W.first : [W.final, W.semi, W.quarter][cup.tree.length - 2 - r]);

/* ---------- Sayfalar ---------- */
const WAR_PAGES = {
  war(W, box, title, head) {
    const me = add(head, 'div', 'war-me'), id = myFighter(), name = add(me, 'span', '', W.me); // o an seçili karakter
    add(name, 'b', '', fighterName(id)); addFlag(me, id, 27); art(me, 44, 44, '', (g, w, h) => bust(g, w, h, id, JOY()));
    for (const [k, go] of [['duel', () => openWar('duel')], ['cup', () => openWar('size')], ['league', openLeague]]) {
      const b = add(box, 'button', 'war-card', '', go); art(b, 220, 150, '', CARDS[k]); add(b, 'b', '', W[k] || LIGA().name);
    }
  },
  size(W, box) {
    for (const [n, text] of [[2, W.two], [4, W.four]]) {
      const b = add(box, 'button', 'war-card', '', () => newCup(n)), team = [myFighter(), ...rivals()].slice(0, n);
      art(b, 220, 150, '', (g, w, h) => { CARDS.cup(g, w, h); g.fillStyle = 'rgba(30,14,60,.45)'; g.fillRect(0, 0, w, h); team.forEach((id, i) => beast(g, w * (i + .5) / n * (n === 2 ? .8 : .94) + w * (n === 2 ? .1 : .03), h * .84, h * (n === 2 ? .62 : .44), q => fighterMini(q, id, { t: 0 }))); });
      add(b, 'b', '', text);
    }
  },
  duel(W, box, title, head) {
    choice = { rival: '', place: '' };
    const strip = (label, list, k, draw) => {
      add(box, 'h2', '', label);
      const s = add(box, 'div', 'strip'), mark = () => [...s.children].forEach((b, i) => b.setAttribute('aria-pressed', choice[k] === list[i][0]));
      list.forEach(([v, name]) => { const b = add(s, 'button', '', '', () => { choice[k] = v; mark(); }); art(b, 84, 62, '', (g, w, h) => (v === '' ? unknown : (q, a, c) => draw(q, a, c, v))(g, w, h)); if (k === 'rival' && v) addFlag(b, v); add(b, 'span', '', name); });
      mark();
    };
    strip(W.rival, [['', W.any], ...rivals().map(id => [id, fighterName(id)])], 'rival', bust);
    strip(W.field, [['', W.any], ...TXT.stages.map((s, i) => [i, s]), [ARENA, W.mix]], 'place', mapPic);
    add(head, 'button', 'war-go', W.fight, () => { cup = null; const c = choice; startWar([myFighter(), c.rival || pickOne(rivals())], c.place === '' ? Math.floor(Math.random() * (ARENA + 1)) : c.place); });
  },
  cup(W, box, title, head) {
    const T = cup.tree, last = T.length - 1, me = myFighter();
    title.textContent = cup.over ? fill(W.champ, fighterName(T[last][0])) : `${W.cup} · ${cupName(W, cup.round)}`;
    if (cup.over) add(head, 'button', 'war-go', W.fresh, () => newCup(cup.size));
    if (cup.over) warShare(head, cupCard);
    else add(head, 'button', 'war-go', W.fight, () => startWar(T[cup.round].slice(0, cupGroup(cup.round)), cup.place, cupStage()));
    const slot = (col, r, i) => {
      const id = T[r][i], next = T[r + 1], lost = id && next && next[Math.floor(i / cupGroup(r))] && next[Math.floor(i / cupGroup(r))] !== id;
      const b = add(col, 'div', `slot${r === last ? ' top' : ''}${id === me && id ? ' me' : ''}${lost ? ' lost' : ''}`);
      art(b, 84, 62, '', (g, w, h) => id ? bust(g, w, h, id, r === last ? JOY() : undefined) : unknown(g, w, h)); if (id) addFlag(b, id, r === last ? 27 : 21); add(b, 'span', '', id ? fighterName(id) : ' ');
    };
    const side = (r, right) => {
      const col = add(box, 'div', 'round'), n = T[r].length / 2, size = cupGroup(r);
      for (let i = 0; i < n; i += size) { const p = add(col, 'div', `match${size > 1 && n > 1 ? ' tied' : ''}${right ? ' right' : ''}`); for (let j = i; j < Math.min(n, i + size); j++) slot(p, r, j + (right ? n : 0)); }
    };
    for (let r = 0; r < last; r++) side(r, false);
    const mid = add(box, 'div', 'round mid'); art(mid, 44, 48, 'gold', (g, w, h) => trophy(g, w / 2, h * .53, h * .48)); slot(mid, last, 0);
    if (!cup.over) add(mid, 'small', '', TXT.stages[cup.place]);
    for (let r = last - 1; r >= 0; r--) side(r, true);
  },
  result(W, box, title, head, { winner, stats, place, timed }) {
    title.textContent = winner ? fill(W.win, fighterName(winner)) : W.draw;
    if (timed) { head.firstChild.hidden = true; add(head, 'button', 'war-go', W.next, () => leagueNext(winner)); }
    else if (cup) { head.firstChild.hidden = true; add(head, 'button', 'war-go', winner ? W.next : W.again, () => (winner ? cupNext(winner, stats) : startWar(cup.tree[cup.round].slice(0, cupGroup(cup.round)), cup.place, cupStage()))); }
    else {
      const c = choice, ids = [...stats].sort((a, b) => a.n - b.n).map(s => s.id);
      add(head, 'button', 'war-go plain', W.other, () => openWar('duel'));
      add(head, 'button', 'war-go', W.again, () => startWar([ids[0], c.rival || pickOne(rivals())], c.place === '' ? Math.floor(Math.random() * (ARENA + 1)) : c.place));
    }
    if (!timed && !cup) warShare(head, () => duelCard({ winner, stats, place }), true);
    const c = add(box, 'canvas', 'happy'), w = 240, h = 250; c.width = w * 2; c.height = h * 2;
    if (winner) party(c, w, h, winner); else { const g = c.getContext('2d'); g.scale(2, 2); stats.slice(0, 2).forEach((s, i) => { g.save(); g.beginPath(); g.rect(i * w / 2, 0, w / 2, h); g.clip(); g.translate(i * w / 2, 0); bust(g, w / 2, h, s.id, { ...CALM, worry: .8 }); g.restore(); }); }
    const right = add(box, 'div', 'stats'), who = n => fighterName(stats.find(s => s.n === n).id);
    add(right, 'p', '', placeName(place));
    const t = add(right, 'table'), first = t.insertRow(); ['', ...W.cols].forEach(x => add(first, 'th', '', x));
    for (const s of stats) {
      const r = t.insertRow(), n = r.insertCell(), sec = Math.max(0, Math.round(s.time)); r.className = s.id === winner ? 'mine' : 'lost';
      art(n, 34, 34, '', (g, a, b) => bust(g, a, b, s.id, s.id === winner ? JOY() : { ...CALM, worry: .9 }));
      addFlag(n, s.id, 21); const d = add(n, 'div'); add(d, 'b', '', fighterName(s.id));
      if (s.cause) add(d, 'small', '', typeof s.cause === 'string' ? W.why[s.cause] : s.cause.by === s.n ? W.why.self : fill(W.why.bomb, who(s.cause.by)));
      for (const v of [s.bombs, s.boxes, s.beasts, s.items, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`]) add(r, 'td', '', String(v));
    }
  },
};

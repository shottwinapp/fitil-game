'use strict';
/* Açılış fotoğrafı, ana menü, ayarlar ve en iyi 5 skor */

/* ---------- En iyi 5: önce kat, sonra skor. {f: kat, s: skor, d: zaman, hard: Zor'da mı; yoksa Normal} ---------- */
let top5 = store.get('top');
if (!Array.isArray(top5)) { // eski sürümün tek rekoru listeye taşınır; katı ve tarihi bilinmiyor
  const old = Number(store.get('best')) || 0;
  top5 = old ? [{ f: 0, s: old, d: 0 }] : [];
}
let topArena = store.get('top1') || []; // tek bölümlük en zor oyunun ilk 5'i
let myRank = 0; // son oyunun sırası, giremediyse 0
function enterScore(f, s, arena) {
  const mine = { f, s, d: Date.now(), hard: !easy };
  const list = [...(arena ? topArena : top5), mine].sort((a, b) => b.f - a.f || b.s - a.s || a.d - b.d).slice(0, 5);
  if (arena) topArena = list; else top5 = list;
  myRank = list.indexOf(mine) + 1;
  if (!testing) { store.set(arena ? 'top1' : 'top', list); window.sendScore?.(s, arena, mine); }
}
function scoreTable(mark, arena) {
  const t = document.createElement('table'), row = (cells, tag) => {
    const r = t.insertRow();
    for (const c of cells) r.appendChild(document.createElement(tag)).textContent = c;
    return r;
  };
  row(['', ...(arena ? [] : [TXT.level, TXT.diff[1]]), TXT.score, TXT.date], 'th');
  (arena ? topArena : top5).forEach((e, i) => {
    const when = e.d ? new Date(e.d).toLocaleString(tongue, { dateStyle: 'short', timeStyle: 'short' }) : '–';
    const r = row([i + 1, ...(arena ? [] : [e.f || '–', e.hard ? TXT.hard : TXT.normal]), e.s, when], 'td');
    if (i + 1 === mark) r.className = 'mine';
  });
  return t;
}

function worldTable(list) {
  const t = document.createElement('table'), row = (cells, tag) => { const r = t.insertRow(); for (const c of cells) r.appendChild(document.createElement(tag)).textContent = c; };
  row(['', TXT.world[1], TXT.level, TXT.diff[1], TXT.score, TXT.date], 'th');
  list.forEach((e, i) => row([i + 1, String(e.n).slice(0, 20), e.f || '–', e.hard ? TXT.hard : TXT.normal, Number(e.s) || 0, e.d ? new Date(e.d).toLocaleDateString(tongue, { day: '2-digit', month: '2-digit', year: '2-digit' }) : '–'], 'td'));
  return t;
}

/* ---------- Menü ve anlatım müziği: çok hafif, dönerek çalar. Tarayıcı izin vermezse ilk dokunuşta başlar ---------- */
const MENU_BAR = 2.4, MENU_CHORDS = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61], [50, 57, 62, 66], [42, 54, 57, 61], [43, 50, 59, 62], [45, 52, 57, 64]];
function songMenu() {
  const n = [];
  MENU_CHORDS.forEach((c, b) => {
    const t = b * MENU_BAR;
    c.slice(1).forEach(m => n.push([t, m, MENU_BAR * 1.1, 'pad', .011]));
    [0, 1, 2, 3, 2, 1].forEach((k, i) => n.push([t + i * .4, c[k] + 12, 1.1, 'pluck', .026]));
  });
  [[78, 2], [76, 1], [74, 3], [71, 2], [74, 1], [73, 3], [74, 2], [78, 1], [81, 3], [79, 2], [78, 1], [76, 3]].reduce((t, [m, d]) => { n.push([t, m, d * .8 * 1.2, 'pluck', .034]); return t + d * .8; }, 0);
  return n;
}
function songGuide() { // anlatımın hafif, yürüyen bölüm müziği
  const n = [];
  MENU_CHORDS.forEach((c, b) => {
    const t = b * MENU_BAR;
    for (let i = 0; i < 8; i++) n.push([t + i * .3, c[[1, 2, 3, 2, 1, 3, 2, 3][i]] + 12, .5, 'pluck', i % 4 ? .02 : .03]);
    n.push([t, c[0], 1.1, 'bass', .035], [t + 1.2, c[0] + 7, 1, 'bass', .028]);
  });
  [[74, 1], [78, 1], [81, 2], [79, 1], [78, 1], [74, 2], [71, 1], [74, 1], [79, 2], [78, 1], [76, 1], [73, 2]].reduce((t, [m, d]) => { n.push([t, m, d * 1.1, 'pluck', .036]); return t + d * 1.2; }, 0);
  return n;
}
const TUNES = { menu: songMenu, demo: songGuide }; // hangi ekranda hangi müzik döner
let menuTurn = 0;
function menuMusic() {
  clearTimeout(menuTurn);
  if (!TUNES[mode]) return;
  if (!conf.music || gone || document.hidden) return stopSong();
  unlockAudio().then(() => {
    clearTimeout(menuTurn);
    if (!TUNES[mode] || !conf.music || gone || document.hidden || audio?.state !== 'running') return;
    playSong(TUNES[mode]());
    menuTurn = setTimeout(menuMusic, MENU_CHORDS.length * MENU_BAR * 1000);
  });
}
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (TUNES[mode] && !songBus) menuMusic(); }, true);
document.addEventListener('visibilitychange', () => { if (mode !== 'menu') return; if (document.hidden) { menuMusic(); audio?.suspend(); } else menuMusic(); });

/* ---------- Ana menü ---------- */
const byId = id => document.getElementById(id);
function add(parent, tag, cls, text, click) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  if (click) e.addEventListener('click', click);
  parent.appendChild(e);
  return e;
}
/* ---------- Arkadaşınla paylaş ve oyundan çık ---------- */
const TELL = { // [paylaş tuşu, gönderilen yazı, çık tuşu, kapanış başlığı, kapanış notu, oyuna dön, emin misin, evet, hayır]
  tr: ['Arkadaşınla paylaş', '{n} oynuyorum, sen de dene!', 'Oyundan çık', 'Görüşmek üzere!', 'Oyunun kayıtlı. Uygulamayı kapatmak için ekranın altından yukarı kaydır, tarayıcıdaysan sekmeyi kapat.', 'Oyuna dön', 'Emin misin?', 'Evet', 'Hayır'],
  en: ['Share with a friend', 'I am playing {n}, try it too!', 'Exit game', 'See you soon!', 'Your game is saved. To close the app, swipe up from the bottom of the screen; in a browser, close the tab.', 'Back to the game', 'Are you sure?', 'Yes', 'No'],
  de: ['Spiel teilen', 'Ich spiele {n}, probier es auch!', 'Spiel beenden', 'Bis bald!', 'Dein Spiel ist gespeichert. Wische zum Schließen der App vom unteren Rand nach oben; im Browser schließe den Tab.', 'Zurück zum Spiel', 'Bist du sicher?', 'Ja', 'Nein'],
  fr: ['Partager à un ami', 'Je joue à {n}, essaie aussi !', 'Quitter le jeu', 'À bientôt !', 'Ta partie est enregistrée. Pour fermer l’application, balaie l’écran du bas vers le haut ; dans un navigateur, ferme l’onglet.', 'Revenir au jeu', 'Tu es sûr ?', 'Oui', 'Non'],
  es: ['Compartir con amigos', 'Estoy jugando a {n}, ¡pruébalo tú también!', 'Salir del juego', '¡Hasta pronto!', 'Tu partida está guardada. Para cerrar la aplicación, desliza hacia arriba desde abajo; en el navegador, cierra la pestaña.', 'Volver al juego', '¿Seguro?', 'Sí', 'No'],
  pt: ['Partilhar com amigos', 'Estou a jogar {n}, experimenta também!', 'Sair do jogo', 'Até breve!', 'O teu jogo está guardado. Para fechar a aplicação, desliza de baixo para cima; no navegador, fecha o separador.', 'Voltar ao jogo', 'Tens a certeza?', 'Sim', 'Não'],
  it: ['Condividi con amici', 'Sto giocando a {n}, provalo anche tu!', 'Esci dal gioco', 'A presto!', 'La partita è salvata. Per chiudere l’app scorri dal basso verso l’alto; nel browser chiudi la scheda.', 'Torna al gioco', 'Vuoi davvero uscire?', 'Sì', 'No'],
  nl: ['Delen met vrienden', 'Ik speel {n}, probeer het ook!', 'Spel verlaten', 'Tot snel!', 'Je spel is opgeslagen. Veeg vanaf de onderkant omhoog om de app te sluiten; sluit in een browser het tabblad.', 'Terug naar het spel', 'Weet je het zeker?', 'Ja', 'Nee'],
  ru: ['Поделиться с другом', 'Я играю в {n}, попробуй и ты!', 'Выйти из игры', 'До встречи!', 'Игра сохранена. Чтобы закрыть приложение, проведи снизу вверх; в браузере закрой вкладку.', 'Вернуться в игру', 'Точно выйти?', 'Да', 'Нет'],
};
const tell = () => TELL[tongue] || TELL.en;
async function shareGame(e) { // telefonun paylaşma menüsü; yoksa link kopyalanır
  const url = location.href.split(/[?#]/)[0].replace(/index\.html$/, ''), b = e.currentTarget;
  if (navigator.share) return navigator.share({ title: GAME.name, text: fill(tell()[1], GAME.name), url }).catch(() => { /* vazgeçti */ });
  try { await navigator.clipboard.writeText(url); b.textContent = TXT.copied; } catch { b.textContent = TXT.noCopy; }
  setTimeout(() => { b.innerHTML = NODES; }, 2000);
}
// Ana ekranın üstündeki simge tuşları
const GEAR = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M10.4 2.8h3.2l.5 2.5 1.9.8 2.1-1.4 2.300 2.300-1.4 2.100.8 1.900 2.500.5v3.200l-2.500.5-.8 1.900 1.400 2.100-2.300 2.300-2.100-1.400-1.900.8-.5 2.500h-3.200l-.5-2.500-1.900-.8-2.100 1.400-2.300-2.300 1.400-2.100-.8-1.900-2.500-.5v-3.200l2.500-.5.8-1.900-1.400-2.100 2.300-2.300 2.100 1.400 1.900-.8z" transform="translate(0 .1) scale(1 .985)"/></svg>';
const NODES = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.800"/><circle cx="17.500" cy="5.500" r="2.800"/><circle cx="17.500" cy="18.500" r="2.800"/><path d="M8.500 10.600l6.500-3.700M8.500 13.400l6.500 3.700"/></svg>';
function iconButton(parent, svg, label, click, cls = '') {
  const b = add(parent, 'button', 'icon ' + cls, '', click);
  b.innerHTML = svg; b.title = label; b.setAttribute('aria-label', label);
  return b;
}
let gone = false; // çıkıldı: müzik susar, kapanış ekranı durur
function exitGame() { // telefon izin verirse uygulama kapanır; iPhone izin vermez, nasıl kapatılacağı yazar
  if (gone) return;
  gone = true; menuMusic(); audio?.suspend();
  const [, , , title, note, back] = tell(), bye = add(document.body, 'div', 'screen');
  bye.id = 'bye';
  add(bye, 'h1', '', title); add(bye, 'p', '', note); add(bye, 'button', '', back, comeBack).focus();
  window.close();
}
function comeBack() { gone = false; byId('bye')?.remove(); showPage('menu'); menuMusic(); }
document.addEventListener('visibilitychange', () => { if (gone && !document.hidden) comeBack(); }); // kapatmadan ayrılıp yeniden açan doğrudan menüyü görür

let page = 'menu', ready = true; // ready: v5'te modeller inene kadar false
function showPage(p) {
  page = p;
  showBack();
  const box = byId('page'), nav = (text, click, cls = '') => add(box, 'button', cls, text, click);
  box.textContent = ''; box.dataset.page = p; box.scrollTop = 0;
  const head = add(box, 'div', 'head');
  add(head, 'h1', '', { menu: GAME.name, best: TXT.best, settings: TXT.settings, fresh: TXT.start, exit: tell()[2], test: 'Bölüm seç (test)' }[p]);
  if (p === 'menu') {
    if (canInstall()) add(head, 'button', 'small', TXT.install, askInstall);
    const start = nav(ready ? TXT.start : TXT.loading, () => (saved ? showPage('fresh') : newGame()), saved ? '' : 'main');
    const cont = nav(TXT.cont, loadGame, saved ? 'main' : '');
    if (!saved) add(cont, 'small', '', TXT.contNone);
    else add(cont, 'small', '', `${fill(TXT.stage, saved.floor + 1)} · ${TXT.score} ${saved.run ? saved.run.score : saved.score}`);
    const row = () => add(box, 'div', 'pair'), put = (r, text, click, cls = '') => add(r, 'button', cls, text, click);
    iconButton(head, GEAR, TXT.settings, () => showPage('settings')); iconButton(head, NODES, tell()[0], shareGame, 'share');
    let r = row();
    const hardest = put(r, TXT.arena[0], startArena), how = put(r, TXT.howTo, startDemo);
    r = row();
    put(r, TXT.best, () => showPage('best'));
    put(r, 'Test', () => showPage('test')); // GEÇİCİ: yayın bitince kaldırılacak
    r = row();
    const swap = put(r, TXT.swap, () => window.switchPlayer?.(), 'small');
    if (window.playerName?.()) add(swap, 'small', '', playerName()); // şu an kim oynuyor
    put(r, tell()[2], () => showPage('exit'), 'small');
    start.disabled = hardest.disabled = how.disabled = !ready; cont.disabled = !ready || !saved;
    return;
  }
  if (p === 'exit') { // hayır: ana ekran
    add(box, 'p', '', tell()[6]);
    nav(tell()[7], exitGame, 'main'); nav(tell()[8], () => showPage('menu'));
    return;
  }
  if (p === 'best') {
    const world = add(box, 'div', 'world');
    window.worldTop?.().then(list => { // internet varsa bütün oyuncuların ilk 3'ü en üste gelir
      if (!list.length || !world.isConnected) return;
      add(world, 'h2', '', TXT.world[0]); world.appendChild(worldTable(list));
      if (top5.length) add(world, 'h2', '', TXT.world[2]);
    });
    if (top5.length) box.appendChild(scoreTable());
    if (topArena.length) { add(box, 'h2', '', TXT.arena[0]); box.appendChild(scoreTable(0, true)); }
    if (!top5.length && !topArena.length) add(box, 'p', '', TXT.none);
  }
  if (p === 'test') TXT.levels.forEach(([name], i) => nav(`${i + 1}. ${name}`, () => testStage(i))); // GEÇİCİ
  if (p === 'fresh') { add(box, 'p', '', TXT.fresh); nav(TXT.yes, newGame, 'main'); }
  if (p === 'settings') {
    const line = (text, tag) => { const l = add(box, tag === 'div' ? 'div' : 'label', 'line'); add(l, 'span', '', text); return add(l, tag); };
    const s = line(TXT.language, 'select');
    s.add(new Option(TXT.auto, ''));
    for (const k in WORDS) s.add(new Option(WORDS[k].lang, k));
    s.value = conf.lang;
    s.addEventListener('change', () => { conf.lang = s.value; store.set('conf', conf); pickLang(); applyText(); window.sendLang?.(); showPage('settings'); byId('page').querySelector('select').focus(); });
    const two = line(TXT.diff[0], 'div'), marks = () => [...two.children].forEach((b, i) => b.setAttribute('aria-pressed', conf.hard === !!i));
    two.className = 'two';
    [false, true].forEach(h => { const b = add(two, 'button', '', h ? TXT.hard : TXT.normal, () => { conf.hard = h; store.set('conf', conf); marks(); }); add(b, 'small', '', `${TXT.score} × ${h ? (1.5).toLocaleString(tongue) : 1}`); });
    marks();
    for (const k of ['sound', 'music']) {
      const b = line(TXT[k], 'input');
      b.type = 'checkbox'; b.setAttribute('role', 'switch'); b.checked = conf[k];
      b.addEventListener('change', () => { conf[k] = b.checked; store.set('conf', conf); if (k === 'music') menuMusic(); });
    }
    if (window.filmTest) nav(TXT.film, filmTest);
  }
  nav(TXT.back, () => showPage('menu'));
}
function applyText() { // sayfadaki sabit yazılar
  byId('skip').textContent = TXT.skip + ' ›';
  byId('pause').setAttribute('aria-label', TXT.paused);
  byId('back').setAttribute('aria-label', TXT.menu);
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = TXT[e.dataset.t]; });
  window.installText?.();
}
// Fotoğraf yukarıdan iner; telefon dikse yan çevrilince iner
function dropPhoto() {
  const h = byId('home');
  h.classList.remove('drop');
  if (matchMedia('(orientation: portrait)').matches) return;
  void h.offsetWidth;
  h.classList.add('drop');
}
matchMedia('(orientation: portrait)').addEventListener('change', e => { if (!e.matches && !byId('home').hidden) dropPhoto(); });
const canInstall = () => !!window.installReady?.(), askInstall = () => window.installNow();

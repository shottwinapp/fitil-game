'use strict';
/* Açılış fotoğrafı, ana menü, ayarlar ve en iyi 5 skor */

/* ---------- En iyi 5: önce kat, sonra skor. {f: kat, s: skor, d: zaman} ---------- */
let top5 = store.get('top');
if (!Array.isArray(top5)) { // eski sürümün tek rekoru listeye taşınır; katı ve tarihi bilinmiyor
  const old = Number(store.get('best')) || 0;
  top5 = old ? [{ f: 0, s: old, d: 0 }] : [];
}
let myRank = 0; // son oyunun sırası, giremediyse 0
function enterScore(f, s) {
  const mine = { f, s, d: Date.now() };
  top5 = [...top5, mine].sort((a, b) => b.f - a.f || b.s - a.s || a.d - b.d).slice(0, 5);
  myRank = top5.indexOf(mine) + 1;
  store.set('top', top5);
}
function scoreTable(mark) {
  const t = document.createElement('table'), row = (cells, tag) => {
    const r = t.insertRow();
    for (const c of cells) r.appendChild(document.createElement(tag)).textContent = c;
    return r;
  };
  row(['', TXT.level, TXT.score, TXT.date], 'th');
  top5.forEach((e, i) => {
    const when = e.d ? new Date(e.d).toLocaleString(tongue, { dateStyle: 'medium', timeStyle: 'short' }) : '–';
    const r = row([i + 1, e.f || '–', e.s, when], 'td');
    if (i + 1 === mark) r.className = 'mine';
  });
  return t;
}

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
let page = 'menu', ready = true; // ready: v5'te modeller inene kadar false
function showPage(p) {
  page = p;
  const box = byId('page'), nav = (text, click, cls = '') => add(box, 'button', cls, text, click);
  box.textContent = ''; box.dataset.page = p; box.scrollTop = 0;
  const head = add(box, 'div', 'head');
  add(head, 'h1', '', { menu: GAME.name, best: TXT.best, settings: TXT.settings, fresh: TXT.start }[p]);
  if (p === 'menu') {
    if (canInstall()) add(head, 'button', 'small', TXT.install, askInstall);
    const start = nav(ready ? TXT.start : TXT.loading, () => (saved ? showPage('fresh') : newGame()), saved ? '' : 'main');
    const cont = nav(TXT.cont, loadGame, saved ? 'main' : '');
    if (!saved) add(cont, 'small', '', TXT.contNone);
    else add(cont, 'small', '', `${fill(TXT.floor, saved.floor + 1)} · ${TXT.score} ${saved.run ? saved.run.score : saved.score}`);
    const how = nav(TXT.howTo, startDemo);
    nav(TXT.best, () => showPage('best'));
    nav(TXT.settings, () => showPage('settings'));
    start.disabled = how.disabled = !ready; cont.disabled = !ready || !saved;
    return;
  }
  if (p === 'best') top5.length ? box.appendChild(scoreTable()) : add(box, 'p', '', TXT.none);
  if (p === 'fresh') { add(box, 'p', '', TXT.fresh); nav(TXT.yes, newGame, 'main'); }
  if (p === 'settings') {
    const line = (text, tag) => { const l = add(box, 'label', 'line'); add(l, 'span', '', text); return add(l, tag); };
    const s = line(TXT.language, 'select');
    s.add(new Option(TXT.auto, ''));
    for (const k in WORDS) s.add(new Option(WORDS[k].lang, k));
    s.value = conf.lang;
    s.addEventListener('change', () => { conf.lang = s.value; store.set('conf', conf); pickLang(); applyText(); showPage('settings'); byId('page').querySelector('select').focus(); });
    for (const k of ['sound', 'music']) {
      const b = line(TXT[k], 'input');
      b.type = 'checkbox'; b.setAttribute('role', 'switch'); b.checked = conf[k];
      b.addEventListener('change', () => { conf[k] = b.checked; store.set('conf', conf); });
    }
    if (window.filmTest) nav(TXT.film, filmTest);
  }
  nav(TXT.back, () => showPage('menu'));
}
function applyText() { // sayfadaki sabit yazılar
  byId('skip').textContent = TXT.skip + ' ›';
  byId('pause').setAttribute('aria-label', TXT.paused);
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

'use strict';
/* Oyuncu adı: ilk açılışta sorulur, telefon hatırlar. Ad, giriş sayısı ve en yüksek skor Google E-Tablo'ya gider; internet yoksa sonra gönderilir */
{
  const TABLO = 'https://script.google.com/macros/s/AKfycbwMkoc5zA82YO_EPVuXLgJh6IYL0qlveOKelhDmF7mUbHqS1uNUKAi-nOXuPSIgFi4xAQ/exec'; // Apps Script'in web uygulaması linki
  const SURUM = document.currentScript.dataset.surum, AWAY = 30 * 60000; // bu kadar uzak kalan dönünce yeniden girmiş sayılır
  const WORDING = {
    tr: ['Kullanıcı adını yaz', 'Adın', 'Oyuna gir', 'İsmini ya da soyismini yazabilirsin.', 'Şu an bulunduğun şehir'], en: ['Enter your username', 'Your name', 'Enter the game', 'You can write your first name or your surname.', 'The city you are in now'], de: ['Gib deinen Benutzernamen ein', 'Dein Name', 'Zum Spiel', 'Du kannst deinen Vornamen oder Nachnamen schreiben.', 'Stadt, in der du gerade bist'],
    fr: ['Écris ton nom de joueur', 'Ton nom', 'Entrer dans le jeu', 'Tu peux écrire ton prénom ou ton nom de famille.', 'La ville où tu es maintenant'], es: ['Escribe tu nombre de usuario', 'Tu nombre', 'Entrar al juego', 'Puedes escribir tu nombre o tu apellido.', 'Ciudad donde estás ahora'], pt: ['Escreve o teu nome de utilizador', 'O teu nome', 'Entrar no jogo', 'Podes escrever o teu nome ou o teu apelido.', 'Cidade onde estás agora'],
    it: ['Scrivi il tuo nome utente', 'Il tuo nome', 'Entra nel gioco', 'Puoi scrivere il tuo nome o il tuo cognome.', 'La città in cui sei ora'], nl: ['Vul je gebruikersnaam in', 'Je naam', 'Naar het spel', 'Je kunt je voornaam of je achternaam invullen.', 'De stad waar je nu bent'], ru: ['Введи имя игрока', 'Твоё имя', 'Войти в игру', 'Можно написать имя или фамилию.', 'Город, где ты сейчас'],
  };
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* kayıt kapalı olabilir */ } };
  const NAME = 'oyuncu', CITY = 'oyuncu-sehir', MINE = 'oyuncu-' + SURUM; // ad V3 ile V4 arasında ortak
  let name = read(NAME) || '', city = read(CITY) || '', busy = false, leftAt = 0;
  const wait = { giris: 0, skor: 0, arena: 0, sentSkor: 0, sentArena: 0, ...read(MINE) }; // giris: tabloya henüz yazılmamış girişler

  // Bu ekrandan önce yapılmış rekorlar da sayılır
  const keep = (score, e = {}) => { if (score > wait.skor) Object.assign(wait, { skor: score, bolum: e.f || 0, zor: !!e.hard, tarih: e.d || 0 }); };
  if (SURUM === 'V3') keep(Number(read('ejder-best')) || 0);
  else {
    for (const e of read('ejder4-top') || []) keep(Number(e.s) || 0, e);
    for (const e of read('ejder4-top1') || []) wait.arena = Math.max(wait.arena, Number(e.s) || 0);
  }

  function send() {
    if (!TABLO || !name || !city || busy || !(wait.giris || wait.skor > wait.sentSkor || wait.arena > wait.sentArena)) return;
    busy = true;
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 20000); // yanıt gelmezse sonra yeniden denenir
    const { giris, skor, arena, bolum, zor, tarih } = wait;
    fetch(TABLO, { method: 'POST', mode: 'no-cors', keepalive: true, signal: stop.signal, body: JSON.stringify({ ad: name, sehir: city, surum: SURUM, giris, skor, arena, bolum, zor, tarih }) }).then(() => {
      clearTimeout(late);
      wait.giris -= giris; wait.sentSkor = skor; wait.sentArena = arena; write(MINE, wait);
      busy = false; send(); // bu arada yenisi geldiyse
    }, () => { clearTimeout(late); busy = false; });
  }
  function enter() { wait.giris++; write(MINE, wait); send(); }
  window.sendScore = (score, arena, entry) => { // oyun bitince çağrılır
    if (arena) wait.arena = Math.max(wait.arena, score); else keep(score, entry);
    write(MINE, wait); send();
  };
  window.worldTop = () => TABLO ? fetch(TABLO + '?ilk3=1', { cache: 'no-store' }).then(r => r.json()).then(l => Array.isArray(l) ? l.slice(0, 3) : []).catch(() => []) : Promise.resolve([]); // bütün oyuncuların ilk 3'ü
  addEventListener('online', send);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leftAt = Date.now();
    else if (leftAt && Date.now() - leftAt > AWAY) enter(); else send();
  });

  function ask() {
    const [title, hint, go, note, where] = WORDING[document.documentElement.lang] || WORDING.en, style = document.createElement('style'), form = document.createElement('form');
    style.textContent = `#oyuncu { position: fixed; inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 14px; overflow-y: auto;
      padding: max(9vh, env(safe-area-inset-top)) 20px 20px; text-align: center; background: radial-gradient(circle at 50% 0, #6b3a6e, #2a1c4e 60%, #120d26); }
      #oyuncu h1 { font-size: clamp(24px, 8vmin, 38px); } #oyuncu input, #oyuncu button { width: min(100%, 340px); min-height: 52px; border: 0; border-radius: 14px; font: inherit; font-size: 19px; }
      #oyuncu input { padding: 0 16px; text-align: center; background: #f4ecff; color: #2a1c4e; -webkit-user-select: text; user-select: text; touch-action: auto; }
      #oyuncu div { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; width: min(100%, 640px); } #oyuncu label { flex: 1 1 240px; max-width: 340px; font-size: 15px; } #oyuncu span { display: block; margin-bottom: 5px; }
      #oyuncu input:focus-visible { outline: 3px solid #5fe3d6; outline-offset: 2px; } #oyuncu button { background: #ffb84d; color: #2a1605; font-weight: 700; } #oyuncu button:disabled { background: #4a3d75; color: #a99bcb; }`;
    form.id = 'oyuncu'; form.innerHTML = '<h1></h1><p id="oyuncu-not"></p><div><label><span></span><input name="nickname" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next"></label><label><span></span><input name="city" maxlength="30" autocomplete="address-level2" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go"></label></div><button disabled></button>';
    const [h, p, , button] = form.children, [input, place] = form.querySelectorAll('input'), [nameText, cityText] = form.querySelectorAll('span'), clean = (box = input) => box.value.replace(/^[\s=+\-@']+/, '').replace(/\s+/g, ' ').trim();
    h.textContent = title; p.textContent = note; input.setAttribute('aria-describedby', p.id); button.textContent = go; nameText.textContent = hint; cityText.textContent = where;
    const missing = () => [input, place].find(box => clean(box).length < 2); // ikisi de zorunlu
    form.addEventListener('input', () => { button.disabled = !!missing(); });
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && missing()) { e.preventDefault(); missing().focus(); } });
    for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'contextmenu', 'dblclick']) form.addEventListener(t, e => e.stopPropagation()); // oyunun tuşları yazıya karışmasın
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (missing()) return missing().focus();
      name = clean(); write(NAME, name); city = clean(place); write(CITY, city);
      document.activeElement?.blur(); form.remove(); style.remove(); scrollTo(0, 0);
      send();
    });
    document.head.append(style); document.body.append(form);
    if (name) input.value = name;
    (missing() || input).focus();
  }
  enter();
  if (!name || !city) ask();
}

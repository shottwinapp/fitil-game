'use strict';
/* "Telefona yükle": Android'de yükleme penceresini açar, açılamıyorsa resimli adımları gösterir. */
(() => {
  const $ = id => document.getElementById(id), ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const installed = ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
  const buttons = document.querySelectorAll('.install');
  let prompt = null, can = false;
  const show = on => { can = on; buttons.forEach(b => { b.hidden = !on; }); if (mode === 'menu' && page === 'menu') showPage('menu'); };

  const svg = body => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const ICON = {
    share: svg('<path d="M17 19h-5v22h24V19h-5M24 30V6M16 13l8-8 8 8"/>'),
    add: svg('<rect x="8" y="8" width="32" height="32" rx="8"/><path d="M24 16v16M16 24h16"/>'),
    dots: svg('<circle cx="24" cy="11" r="2"/><circle cx="24" cy="24" r="2"/><circle cx="24" cy="37" r="2"/>'),
    app: '<img src="icons/icon-180.png" alt="">',
  };
  window.installText = () => {
    const lines = [...TXT[ios ? 'ios' : 'android'], fill(TXT.open, GAME.name)], icons = [ios ? 'share' : 'dots', 'add', 'app'];
    $('steps').innerHTML = lines.map((text, i) => `<li>${ICON[icons[i]]}<span>${text}</span></li>`).join('');
    $('guide-note').textContent = fill(TXT.note, ios ? 'Safari' : 'Chrome');
  };
  installText();

  window.installReady = () => can;
  window.installNow = async () => {
    if (!prompt) { $('guide').hidden = false; showBack(); $('guide-close').focus(); return; }
    const p = prompt;
    prompt = null; // tarayıcı aynı pencereyi ikinci kez açtırmaz
    await p.prompt();
    if ((await p.userChoice).outcome === 'accepted') show(false);
  };
  buttons.forEach(b => b.addEventListener('click', installNow));
  $('guide-close').addEventListener('click', () => { $('guide').hidden = true; showBack(); });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href.split(/[?#]/)[0]); $('copy').textContent = TXT.copied; }
    catch { $('copy').textContent = TXT.noCopy; }
    setTimeout(() => { $('copy').textContent = TXT.copy; }, 2000);
  });

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; if (!installed) show(true); });
  addEventListener('appinstalled', () => { show(false); $('guide').hidden = true; showBack(); });
  show(!installed && (ios || android));
})();

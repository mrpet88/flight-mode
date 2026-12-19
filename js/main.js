/* ---------- router ---------- */
const G = { sudoku: SD, pace: PB, dodge: DG, words: WS, stretch: ST, code: CD, chess: CHS, bugs: BH, dutch: NL };
let cur = null;
function bests() {
  for (const [id, f] of Object.entries(CARDS)) {
    const el = $('b-' + id); if (!el) continue;
    let c = {}; try { c = f() || {}; } catch (e) {}
    el.innerHTML = esc(c.text || '') + (c.trend ? ` <span class="tr ${c.trend > 0 ? 'up' : 'dn'}" title="Last 5 sessions against the 5 before">${c.trend > 0 ? '▲' : '▼'}</span>` : '');
  }
}
function route() {
  const h = location.hash.slice(1);
  let next = G[h] ? h : null, arg = null;
  if (h.startsWith('c-')) { next = 'code'; arg = h.slice(2); }
  if (cur && cur !== next) G[cur].leave();
  $('home').hidden = !!next;
  for (const k in G) $(k).hidden = k !== next;
  cur = next;
  if (next) G[next].enter(arg); else bests();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if (e.key === 'Escape' && cur) { location.hash = cur === 'code' && chCur ? 'code' : ''; return; }
  if (e.key.startsWith('Arrow') || e.key === 'a' || e.key === 'd') keys[e.key] = true;
  if (cur && !e.metaKey && !e.ctrlKey && !e.altKey) G[cur].key(e);
});
addEventListener('keyup', e => { keys[e.key] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && cur === 'dodge') dgPause(); if (document.hidden && sd) sdSave(); });
route();

/* ---------- backup ---------- */
// Ask the browser not to clear saved progress when storage runs low.
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
$('bk-copy').onclick = async () => {
  const txt = Stats.dump();
  $('bk-text').value = txt; $('bk-box').hidden = false;
  try { await navigator.clipboard.writeText(txt); $('bk-msg').textContent = 'Backup copied. Paste it into a note to keep it safe.'; }
  catch (e) { $('bk-text').select(); $('bk-msg').textContent = 'Select the text below and copy it.'; }
};
$('bk-restore').onclick = () => { $('bk-box').hidden = false; $('bk-text').value = ''; $('bk-text').focus(); $('bk-msg').textContent = 'Paste a backup below, then tap Restore now.'; $('bk-apply').hidden = false; };
$('bk-apply').onclick = () => {
  try { Stats.restore($('bk-text').value.trim()); $('bk-msg').textContent = 'Restored. Reloading.'; setTimeout(() => location.reload(), 600); }
  catch (e) { $('bk-msg').textContent = 'That doesn\'t look like a Flight Mode backup.'; }
};

/* ---------- offline + install ---------- */
const stEl = $('status');
if (location.protocol === 'file:') stEl.textContent = 'Opened as a file. Host it once to install it.';
else if ('serviceWorker' in navigator) {
  // When a new version takes over, reload straight away if on the home screen.
  const hadCtl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtl && !cur) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)
    .then(() => { stEl.textContent = 'Ready offline. Works with no signal.'; stEl.classList.add('ok'); })
    .catch(() => { stEl.textContent = 'Offline mode not available in this browser'; });
} else stEl.textContent = 'Offline mode not available in this browser';
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let deferred = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferred = e;
  $('inst').innerHTML = '<button class="install" id="inst-btn">Install app</button>';
  $('inst-btn').onclick = async () => { deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null; $('inst').innerHTML = ''; };
});
if (!standalone && /iPhone|iPad|iPod/.test(navigator.userAgent)) $('inst').innerHTML = '<p class="ihint">To install: tap Share, then Add to Home Screen.</p>';

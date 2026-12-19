const $ = id => document.getElementById(id);
const S = {
  get(k, d) { try { const v = localStorage.getItem('fm.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('fm.' + k, JSON.stringify(v)); } catch (e) {} }
};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Local calendar date as YYYY-MM-DD (never UTC).
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);

/* ---------- stats ---------- */
// One saved record for every game: sessions (newest last, capped), personal bests, and per-game values.
const Stats = {
  d: null,
  load() {
    if (!this.d) this.d = S.get('stats', null) || Stats.migrate();
    return this.d;
  },
  // Brings over scores saved before the shared store existed. Old keys are left in place.
  migrate() {
    const g = {}, mk = () => ({ sessions: [], best: {}, v: {} });
    const sb = S.get('sdbest', {});
    if (Object.keys(sb).length) { g.sudoku = mk(); Object.assign(g.sudoku.best, sb); }
    const pb = S.get('pbbest', 0); if (pb) { g.pace = mk(); g.pace.best.score = pb; }
    const db = S.get('dgbest', 0); if (db) { g.dodge = mk(); g.dodge.best.score = db; }
    const ws = S.get('ws', null); if (ws && ws.best) { g.words = mk(); g.words.best.streak = ws.best; }
    const d = { v: 1, g };
    S.set('stats', d);
    return d;
  },
  g(game) { const d = this.load(); return d.g[game] || (d.g[game] = { sessions: [], best: {}, v: {} }); },
  save() { S.set('stats', this.d); },
  add(game, s) {
    const g = this.g(game);
    g.sessions.push(Object.assign({ t: Date.now() }, s));
    if (g.sessions.length > 300) g.sessions.splice(0, g.sessions.length - 300);
    this.save();
  },
  // Records a personal best; returns true when it is a new one.
  best(game, key, val, lower) {
    const g = this.g(game), b = g.best[key];
    if (b == null || (lower ? val < b : val > b)) { g.best[key] = val; this.save(); return true; }
    return false;
  },
  getBest(game, key) { return this.g(game).best[key]; },
  get(game, key, d) { const v = this.g(game).v[key]; return v === undefined ? d : v; },
  set(game, key, val) { this.g(game).v[key] = val; this.save(); },
  sessions(game) { return this.g(game).sessions; },
  // Numbers to chart, oldest first.
  series(game, f, filter) { return this.sessions(game).filter(filter || (() => true)).map(f || (s => s.s)).filter(x => typeof x === 'number' && isFinite(x)); },
  // 1 better, -1 worse, 0 flat or too few: average of the last 5 against the 5 before.
  trend(arr, lower) {
    if (arr.length < 6) return 0;
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    const a = avg(arr.slice(-5)), b = avg(arr.slice(-10, -5));
    const d = (a - b) / (Math.abs(b) || 1);
    if (Math.abs(d) < .02) return 0;
    return (lower ? -d : d) > 0 ? 1 : -1;
  },
  dump() { return JSON.stringify({ app: 'flight-mode', at: new Date().toISOString(), data: Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('fm.')).map(k => [k, localStorage.getItem(k)])) }); },
  restore(txt) {
    const j = JSON.parse(txt);
    if (!j || j.app !== 'flight-mode' || typeof j.data !== 'object') throw new Error('Not a Flight Mode backup');
    for (const [k, v] of Object.entries(j.data)) if (k.startsWith('fm.') && typeof v === 'string') localStorage.setItem(k, v);
    this.d = null;
  }
};

// Home card number for each game: CARDS[id] = () => ({ text, trend }).
const CARDS = {};

// Progress strip at the top of a game: main number, best, last, and a sparkline of recent sessions.
function strip(el, o) {
  if (typeof el === 'string') el = $(el);
  if (!el) return;
  const cells = [[o.main, o.label]].concat(o.cells || []).filter(c => c[0] != null && c[0] !== '');
  const arr = (o.series || []).slice(-20);
  let spark = '';
  if (arr.length >= 2) {
    const lo = Math.min(...arr), hi = Math.max(...arr), span = hi - lo || 1;
    const pts = arr.map((v, i) => `${(i / (arr.length - 1) * 100).toFixed(1)},${(o.lower ? (v - lo) / span * 26 + 2 : 28 - (v - lo) / span * 26).toFixed(1)}`).join(' ');
    spark = `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-label="Last ${arr.length} sessions"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }
  el.innerHTML = cells.map(([v, l]) => `<div><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join('') + (spark ? `<div class="spk">${spark}<small>Last ${arr.length}</small></div>` : '');
}

/* ---------- audio ---------- */
let actx = null;
function beep(f = 880, d = .15) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = f; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(.18, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + d);
    o.start(); o.stop(actx.currentTime + d);
  } catch (e) {}
}

/* ---------- SUDOKU ---------- */
const HOLES = { easy: 38, medium: 47, hard: 54 };
function canPlace(g, i, n) {
  const r = Math.floor(i / 9), c = i % 9, br = r - r % 3, bc = c - c % 3;
  for (let k = 0; k < 9; k++) {
    if (g[r * 9 + k] === n || g[k * 9 + c] === n) return false;
    if (g[(br + Math.floor(k / 3)) * 9 + bc + k % 3] === n) return false;
  }
  return true;
}
function fillGrid(g) {
  const i = g.indexOf(0); if (i < 0) return true;
  for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) { if (canPlace(g, i, n)) { g[i] = n; if (fillGrid(g)) return true; g[i] = 0; } }
  return false;
}
function countSol(g, lim) {
  let best = -1, bc = null;
  for (let i = 0; i < 81; i++) if (!g[i]) {
    const c = []; for (let n = 1; n <= 9; n++) if (canPlace(g, i, n)) c.push(n);
    if (!c.length) return 0;
    if (!bc || c.length < bc.length) { best = i; bc = c; if (c.length === 1) break; }
  }
  if (best < 0) return 1;
  let t = 0;
  for (const n of bc) { g[best] = n; t += countSol(g, lim - t); g[best] = 0; if (t >= lim) break; }
  return t;
}
function makePuzzle(holes) {
  const sol = Array(81).fill(0); fillGrid(sol);
  const p = sol.slice(); let removed = 0;
  for (const i of shuffle([...Array(81).keys()])) {
    if (removed >= holes) break;
    const v = p[i]; p[i] = 0;
    if (countSol(p.slice(), 2) !== 1) p[i] = v; else removed++;
  }
  return { p, sol };
}
let sd = S.get('sudoku', null), sdDiff = S.get('sddiff', 'easy'), notesMode = false, sdTick = null;
const grid = $('sd-grid'), pad = $('sd-pad');
grid.innerHTML = [...Array(81).keys()].map(i => {
  const r = Math.floor(i / 9), c = i % 9;
  return `<button class="cell${c % 3 === 2 && c < 8 ? ' br' : ''}${r % 3 === 2 && r < 8 ? ' bb' : ''}${c === 8 ? ' c8' : ''}${r === 8 ? ' r8' : ''}" data-i="${i}" role="gridcell"></button>`;
}).join('');
pad.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('');
const cells = [...grid.children];
function sdSave() { S.set('sudoku', sd); }
function sdNew() {
  $('sd-msg').textContent = 'Making a puzzle';
  setTimeout(() => {
    const { p, sol } = makePuzzle(HOLES[sdDiff]);
    sd = { p, sol, cur: p.slice(), notes: Array(81).fill(0), sel: -1, diff: sdDiff, t: 0, err: 0, hints: 0, done: false, undo: [] };
    sdSave(); sdRender();
  }, 20);
}
function sdRender() {
  document.querySelectorAll('#sd-diff button').forEach(b => b.classList.toggle('on', b.dataset.d === sdDiff));
  $('sd-notes').classList.toggle('on', notesMode);
  if (!sd) return;
  const s = sd.sel, sv = s >= 0 ? sd.cur[s] : 0, sr = Math.floor(s / 9), sc = s % 9;
  cells.forEach((el, i) => {
    const r = Math.floor(i / 9), c = i % 9, v = sd.cur[i];
    const peer = s >= 0 && (r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3)));
    el.classList.remove('g', 'peer', 'same', 'sel', 'err');
    if (sd.p[i]) el.classList.add('g');
    if (peer) el.classList.add('peer');
    if (sv && v === sv) el.classList.add('same');
    if (i === s) el.classList.add('sel');
    if (v && v !== sd.sol[i]) el.classList.add('err');
    if (v) el.textContent = v;
    else if (sd.notes[i]) el.innerHTML = '<span class="nt">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<span>${sd.notes[i] & (1 << n) ? n : ''}</span>`).join('') + '</span>';
    else el.textContent = '';
    el.setAttribute('aria-label', `Row ${r + 1} column ${c + 1}, ${v || 'empty'}`);
  });
  const cnt = Array(10).fill(0); sd.cur.forEach((v, i) => { if (v && v === sd.sol[i]) cnt[v]++; });
  [...pad.children].forEach((b, k) => b.disabled = cnt[k + 1] >= 9 || sd.done);
  $('sd-time').textContent = fmt(sd.t);
  sdStrip();
  const best = Stats.getBest('sudoku', sd.diff);
  $('sd-msg').textContent = sd.done ? `Solved in ${fmt(sd.t)}${sd.hints ? ` with ${sd.hints} hint${sd.hints > 1 ? 's' : ''}` : ''}. Tap New puzzle for another.`
    : `${sd.diff[0].toUpperCase() + sd.diff.slice(1)} · mistakes ${sd.err}${best ? ' · best ' + fmt(best) : ''}`;
}
function sdWinCheck() {
  if (sd.cur.every((v, i) => v === sd.sol[i])) {
    sd.done = true; sd.sel = -1;
    Stats.add('sudoku', { s: sd.t, diff: sd.diff, hints: sd.hints, err: sd.err });
    if (!sd.hints) Stats.best('sudoku', sd.diff, sd.t, true);
    beep(660, .12); setTimeout(() => beep(990, .2), 130);
  }
}
function sdInput(n) {
  if (!sd || sd.done) return;
  const i = sd.sel; if (i < 0 || sd.p[i]) return;
  sd.undo.push([i, sd.cur[i], sd.notes[i]]); if (sd.undo.length > 300) sd.undo.shift();
  if (notesMode && n) { sd.notes[i] ^= 1 << n; sd.cur[i] = 0; }
  else {
    sd.cur[i] = sd.cur[i] === n ? 0 : n; sd.notes[i] = 0;
    if (n && sd.cur[i] === n) {
      if (n !== sd.sol[i]) sd.err++;
      else { const r = Math.floor(i / 9), c = i % 9; for (let k = 0; k < 81; k++) { const kr = Math.floor(k / 9), kc = k % 9; if (kr === r || kc === c || (Math.floor(kr / 3) === Math.floor(r / 3) && Math.floor(kc / 3) === Math.floor(c / 3))) sd.notes[k] &= ~(1 << n); } }
    }
  }
  sdWinCheck(); sdSave(); sdRender();
}
grid.addEventListener('click', e => { const b = e.target.closest('.cell'); if (!b || !sd || sd.done) return; sd.sel = +b.dataset.i; sdRender(); });
pad.addEventListener('click', e => { const b = e.target.closest('button'); if (b) sdInput(+b.dataset.n); });
$('sd-erase').onclick = () => sdInput(0);
$('sd-notes').onclick = () => { notesMode = !notesMode; sdRender(); };
$('sd-undo').onclick = () => { if (!sd || sd.done || !sd.undo.length) return; const [i, v, nt] = sd.undo.pop(); sd.cur[i] = v; sd.notes[i] = nt; sd.sel = i; sdSave(); sdRender(); };
$('sd-hint').onclick = () => {
  if (!sd || sd.done) return;
  let i = sd.sel;
  if (i < 0 || sd.p[i] || sd.cur[i] === sd.sol[i]) { const open = sd.cur.map((v, k) => v === sd.sol[k] ? -1 : k).filter(k => k >= 0); if (!open.length) return; i = pick(open); }
  sd.undo.push([i, sd.cur[i], sd.notes[i]]);
  sd.cur[i] = sd.sol[i]; sd.notes[i] = 0; sd.sel = i; sd.hints++;
  sdWinCheck(); sdSave(); sdRender();
};
$('sd-diff').onclick = e => { const b = e.target.closest('button'); if (!b) return; sdDiff = b.dataset.d; S.set('sddiff', sdDiff); sdRender(); if (!sd || sd.done || confirmNew()) sdNew(); };
let newArmed = 0;
function confirmNew() { if (Date.now() - newArmed < 2500) return true; newArmed = Date.now(); $('sd-msg').textContent = 'Tap again to start a new puzzle and drop this one.'; return false; }
$('sd-new').onclick = () => { if (!sd || sd.done || sd.cur.every((v, i) => v === sd.p[i]) || confirmNew()) sdNew(); };
function sdKey(e) {
  if (!sd) return;
  if (/^[1-9]$/.test(e.key)) return sdInput(+e.key);
  if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') return sdInput(0);
  if (e.key === 'n') { notesMode = !notesMode; return sdRender(); }
  const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (mv && !sd.done) { e.preventDefault(); sd.sel = sd.sel < 0 ? 40 : (sd.sel + mv + 81) % 81; sdRender(); }
}
function sdStrip() {
  const d = sd ? sd.diff : sdDiff, b = Stats.getBest('sudoku', d);
  const ser = Stats.series('sudoku', s => s.s, s => s.diff === d && !s.hints);
  strip('pg-sudoku', { main: String(Stats.sessions('sudoku').length), label: 'Solved', cells: [[b != null ? fmt(b) : '–', 'Best ' + d], [ser.length ? fmt(ser[ser.length - 1]) : '–', 'Last ' + d]], series: ser, lower: true });
}
CARDS.sudoku = () => {
  const d = ['hard', 'medium', 'easy'].find(k => Stats.getBest('sudoku', k) != null);
  if (!d) return { text: '' };
  return { text: 'Best ' + fmt(Stats.getBest('sudoku', d)) + ' ' + d, trend: Stats.trend(Stats.series('sudoku', s => s.s, s => s.diff === d && !s.hints), true) };
};
const SD = {
  enter() { if (!sd) sdNew(); else sdRender(); clearInterval(sdTick); sdTick = setInterval(() => { if (sd && !sd.done && !document.hidden) { sd.t++; $('sd-time').textContent = fmt(sd.t); if (sd.t % 5 === 0) sdSave(); } }, 1000); },
  leave() { clearInterval(sdTick); if (sd) sdSave(); },
  key: sdKey
};

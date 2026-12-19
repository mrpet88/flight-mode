/* ---------- CHESS TACTICS ---------- */
// Lichess puzzles (CC0) with a local Elo-style puzzle rating. chess.js (BSD-2) checks the moves.
const CHS = (() => {
  const WINDOW = 150, START = 1200;
  // Original piece drawings, 45x45 grid.
  const PIECE = {
    p: '<circle cx="22.5" cy="13" r="5.5"/><path d="M16.5 24.5c0-3.5 2.7-6 6-6s6 2.5 6 6c0 2.2-1.2 3.7-2.8 4.6L29.5 35h-14l3.8-5.9c-1.6-.9-2.8-2.4-2.8-4.6z"/><path d="M11 39.5h23V35H11z"/>',
    r: '<path d="M11 39.5h23V35H11zM14.5 35l1.5-13h13l1.5 13zM12.5 22v-9.5h4V16h4v-3.5h4V16h4v-3.5h4V22z"/>',
    n: '<path d="M13 39.5h21c0-7-2-12-4-16-1.5-3-1-7-3-10.5S21.5 8 18.5 8l-2-3.5-2.2 4.2C11 11 8.5 15 7.5 20.5c-.4 2 .8 3.5 2.6 3.5 2 0 3-1.5 4.6-2.6 1.2-.2 2.6-.4 3.8-1.4-1.5 5-5.5 8.5-5.5 19.5z"/><circle cx="14" cy="14" r="1.4" class="ey"/>',
    b: '<circle cx="22.5" cy="8" r="2.8"/><path d="M22.5 10.8c-5.5 4-8.5 8.5-8.5 13 0 3.7 3.3 6 8.5 6s8.5-2.3 8.5-6c0-4.5-3-9-8.5-13z"/><path d="M15.5 34h14l-1.5-4.2H17z"/><path d="M10 39.5c3.5-1.5 8-1 12.5-3.5 4.5 2.5 9 2 12.5 3.5z"/><path d="M25.5 16.5l-5.5 5.5" class="ln"/>',
    q: '<circle cx="9" cy="13" r="2.4"/><circle cx="16" cy="9.5" r="2.4"/><circle cx="22.5" cy="8" r="2.4"/><circle cx="29" cy="9.5" r="2.4"/><circle cx="36" cy="13" r="2.4"/><path d="M9 26.5l1-11 5.5 8 1-12 6 11 6-11 1 12 5.5-8 1 11c-4.5 2-9 3-13.5 3S13.5 28.5 9 26.5z"/><path d="M12.5 34h20l-2-5.5h-16z"/><path d="M10.5 39.5h24V35h-24z"/>',
    k: '<path d="M21 3.5h3v4h3.5v3H24V15h-3v-4.5h-3.5v-3H21z"/><path d="M11.5 30c-3.5-6 .5-13 6.5-13 2.2 0 3.6 1.2 4.5 3.2.9-2 2.3-3.2 4.5-3.2 6 0 10 7 6.5 13z"/><path d="M12 34.5h21V30H12z"/><path d="M10.5 39.5h24V35h-24z"/>'
  };
  const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  const svgCache = {};
  const svg = (t, c) => svgCache[t + c] || (svgCache[t + c] = `<svg viewBox="0 0 45 45" class="pc ${c}" aria-hidden="true"><g fill="${c === 'w' ? '#fff' : '#1e2633'}" stroke="${c === 'w' ? '#1e2633' : '#0b0f16'}" stroke-width="1.4" stroke-linejoin="round">${PIECE[t]}</g></svg>`);
  const themeName = t => { const s = t.replace(/([A-Z]|\d+)/g, ' $1').toLowerCase().trim(); return s[0].toUpperCase() + s.slice(1); };

  let Chess = null, P = null, loading = null;
  let game = null, pz = null, ply = 0, orient = 'w', sel = null, legal = [], lastMv = null, mark = {}, hintSq = [];
  let state = 'idle', failed = false, settled = false, delta = 0, busy = 0, sess = null, downSq = null;

  const rating = () => Stats.get('chess', 'rating', START);
  const board = $('cz-board');
  function status(t, cls) { const el = $('cz-st'); el.textContent = t; el.className = 'cz-st' + (cls ? ' ' + cls : ''); }

  function load() {
    if (P && Chess) return Promise.resolve();
    loading = loading || Promise.all([
      import('../vendor/chess.js').then(m => { Chess = m.Chess; }),
      fetch('data/puzzles.json').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(d => { P = d; })
    ]).catch(e => { loading = null; throw e; });
    return loading;
  }

  function render() {
    if (!game) return;
    let h = '';
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
      const f = orient === 'w' ? col : 7 - col, r = orient === 'w' ? 7 - row : row;
      const sq = 'abcdefgh'[f] + (r + 1), p = game.get(sq);
      let cls = 'sq ' + ((f + r) % 2 ? 'l' : 'd');
      if (lastMv && (sq === lastMv[0] || sq === lastMv[1])) cls += ' lm';
      if (sq === sel) cls += ' sel';
      if (hintSq.includes(sq)) cls += ' hint';
      if (mark[sq]) cls += ' ' + mark[sq];
      const tgt = legal.some(m => m.to === sq);
      h += `<button class="${cls}" data-sq="${sq}" aria-label="${sq}${p ? ' ' + (p.color === 'w' ? 'white ' : 'black ') + NAMES[p.type] : ''}">` +
        (p ? svg(p.type, p.color) : '') + (tgt ? (p ? '<span class="cp"></span>' : '<span class="dt"></span>') : '') +
        (col === 0 ? `<span class="cr r">${r + 1}</span>` : '') + (row === 7 ? `<span class="cr f">${'abcdefgh'[f]}</span>` : '') + '</button>';
    }
    board.innerHTML = h;
    $('cz-rt').textContent = rating();
    $('cz-next').textContent = state === 'play' || state === 'intro' ? 'Skip' : 'Next';
  }

  function playUci(u) {
    game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    lastMv = [u.slice(0, 2), u.slice(2, 4)];
  }
  const side = () => (orient === 'w' ? 'White' : 'Black');

  function choose() {
    const r = rating(), seen = new Set(Stats.get('chess', 'seen', []));
    let pool = [];
    for (let w = WINDOW; !pool.length && w <= 2000; w += 100) pool = P.filter(p => !seen.has(p[0]) && Math.abs(p[3] - r) <= w);
    if (!pool.length) { Stats.set('chess', 'seen', []); pool = P.filter(p => Math.abs(p[3] - r) <= WINDOW); }
    return pick(pool.length ? pool : P);
  }

  function start(row) {
    pz = { id: row[0], fen: row[1], moves: row[2].split(' '), r: row[3], themes: row[4] ? row[4].split(' ') : [] };
    game = new Chess(pz.fen);
    orient = game.turn() === 'w' ? 'b' : 'w';
    ply = 0; sel = null; legal = []; lastMv = null; mark = {}; hintSq = [];
    failed = false; settled = false; state = 'intro';
    Stats.set('chess', 'cur', pz.id);
    $('cz-info').textContent = '';
    status(`You play ${side()}`);
    render();
    const id = pz.id;
    busy++;
    setTimeout(() => {
      busy--;
      if (!pz || pz.id !== id) return;
      playUci(pz.moves[0]); ply = 1; state = 'play';
      status(`${side()} to move. Find the best move.`);
      render();
    }, 650);
  }

  function settle(win) {
    if (settled) return;
    settled = true;
    const r = rating(), n = Stats.get('chess', 'n', 0), k = n < 20 ? 48 : 20;
    const exp = 1 / (1 + Math.pow(10, (pz.r - r) / 400));
    const nr = Math.max(400, Math.round(r + k * ((win ? 1 : 0) - exp)));
    delta = nr - r;
    Stats.set('chess', 'rating', nr); Stats.set('chess', 'n', n + 1); Stats.best('chess', 'rating', nr);
    const th = Stats.get('chess', 'themes', {});
    for (const t of pz.themes) { const a = th[t] || (th[t] = [0, 0]); a[1]++; if (win) a[0]++; }
    Stats.set('chess', 'themes', th);
    const seen = Stats.get('chess', 'seen', []); seen.push(pz.id); Stats.set('chess', 'seen', seen);
    Stats.set('chess', 'cur', null);
    if (!sess) sess = { n: 0, won: 0, r0: r };
    sess.n++; if (win) sess.won++;
    if (sess.n >= 10) endSession();
    $('cz-info').innerHTML = `Puzzle rated ${pz.r}${pz.themes.length ? ' · ' + esc(pz.themes.slice(0, 3).map(themeName).join(', ')) : ''} · <a href="https://lichess.org/training/${esc(pz.id)}">view on Lichess</a>`;
    paint();
  }
  const dtxt = () => (delta >= 0 ? '+' : '') + delta;

  function endSession() {
    if (sess && sess.n) Stats.add('chess', { s: rating(), n: sess.n, won: sess.won, d: rating() - sess.r0 });
    sess = null;
  }

  function solved() {
    state = 'done';
    settle(!failed);
    status(failed ? `Solved, with help. ${dtxt()}` : `Solved! ${dtxt()}`, 'ok');
    if (!failed) beep(880, .12);
    render();
  }

  function showSolution(prefix) {
    state = 'solution';
    const id = pz.id;
    const step = () => {
      if (!pz || pz.id !== id) return;
      if (ply >= pz.moves.length) { state = 'done'; status(`${prefix} ${dtxt()}`, 'bad'); render(); return; }
      const u = pz.moves[ply++];
      playUci(u); hintSq = []; render();
      busy++; setTimeout(() => { busy--; step(); }, 750);
    };
    status('Here is the solution', 'bad');
    step();
  }

  function tryMove(from, to) {
    const exp = pz.moves[ply];
    const opts = legal.filter(m => m.to === to);
    let promo;
    if (opts.some(m => m.promotion)) promo = (exp && exp.slice(0, 4) === from + to && exp[4]) || 'q';
    const prev = lastMv;
    const mv = game.move({ from, to, promotion: promo });
    const uci = from + to + (mv.promotion || '');
    sel = null; legal = []; lastMv = [from, to]; hintSq = [];
    if (uci === exp || game.isCheckmate()) {
      ply++;
      if (ply >= pz.moves.length || game.isCheckmate()) return solved();
      status('Best move. Keep going.', 'ok');
      render();
      const id = pz.id;
      busy++;
      setTimeout(() => {
        busy--;
        if (!pz || pz.id !== id || state !== 'play') return;
        playUci(pz.moves[ply]); ply++;
        status(`${side()} to move. Find the next move.`);
        render();
      }, 500);
    } else {
      state = 'wrong';
      mark[to] = 'bad'; render();
      settle(false);
      status(`Not the best move. ${dtxt()}`, 'bad');
      beep(220, .2);
      const id = pz.id;
      busy++;
      setTimeout(() => {
        busy--;
        if (!pz || pz.id !== id) return;
        game.undo(); delete mark[to]; lastMv = prev; render();
        showSolution('Missed it.');
      }, 900);
    }
  }

  function tap(sq) {
    if (state !== 'play' || busy) return;
    const p = game.get(sq);
    if (sel && legal.some(m => m.to === sq)) return tryMove(sel, sq);
    if (p && p.color === game.turn()) { sel = sq === sel ? null : sq; legal = sel ? game.moves({ square: sq, verbose: true }) : []; }
    else { sel = null; legal = []; }
    render();
  }
  board.addEventListener('pointerdown', e => { const b = e.target.closest('.sq'); if (!b) return; e.preventDefault(); downSq = b.dataset.sq; tap(downSq); });
  board.addEventListener('pointerup', e => {
    const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.sq');
    if (b && downSq && b.dataset.sq !== downSq && sel === downSq) tap(b.dataset.sq);
    downSq = null;
  });
  board.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest('.sq'); if (b) { e.preventDefault(); tap(b.dataset.sq); } } });

  $('cz-hint').onclick = () => {
    if (state !== 'play' || busy) return;
    const exp = pz.moves[ply];
    failed = true;
    hintSq = hintSq.length ? [exp.slice(0, 2), exp.slice(2, 4)] : [exp.slice(0, 2)];
    status(hintSq.length > 1 ? 'Move the highlighted piece to the highlighted square.' : 'Hint: move the highlighted piece. No rating gain now.');
    render();
  };
  $('cz-sol').onclick = () => {
    if (state !== 'play' || busy) return;
    settle(false); sel = null; legal = [];
    showSolution('Solution shown.');
  };
  $('cz-next').onclick = () => {
    if (!P || busy) return;
    if ((state === 'play' || state === 'intro') && !settled) settle(false);
    start(choose());
  };

  function paint() {
    const r = rating(), best = Stats.getBest('chess', 'rating');
    strip('pg-chess', { main: String(r), label: 'Puzzle rating', cells: [[best ? String(best) : '–', 'Best'], [sess ? `${sess.won}/${sess.n}` : '0/0', 'This session']], series: Stats.series('chess') });
    const th = Stats.get('chess', 'themes', {});
    const rows = Object.entries(th).filter(([, a]) => a[1] >= 3).map(([t, a]) => [t, a[0] / a[1], a[1]]).sort((x, y) => x[1] - y[1]).slice(0, 6);
    $('cz-themes').innerHTML = rows.length ? '<div class="bars"><h3>Weakest themes</h3>' + rows.map(([t, p, n]) =>
      `<div class="brow"><span>${esc(themeName(t))}</span><span class="bt"><i style="width:${Math.round(p * 100)}%"></i></span><span>${Math.round(p * 100)}%</span></div>`).join('') + '</div>' : '';
    $('cz-rt').textContent = r;
  }

  CARDS.chess = () => Stats.get('chess', 'n', 0) ? { text: 'Rating ' + rating(), trend: Stats.trend(Stats.series('chess')) } : { text: '' };
  document.addEventListener('visibilitychange', () => { if (document.hidden) endSession(); });

  return {
    enter() {
      paint();
      if (pz && state !== 'done') { render(); return; }
      if (!P) status('Loading puzzles');
      load().then(() => {
        if (pz && state !== 'done') return render();
        const cur = Stats.get('chess', 'cur', null), row = cur && P.find(p => p[0] === cur);
        start(row || choose());
      }).catch(() => status('Couldn\'t load the puzzles. Open the app once with signal.', 'bad'));
    },
    leave() { endSession(); sel = null; legal = []; },
    key() {}
  };
})();

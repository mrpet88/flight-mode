/* ================= BUG HUNT ================= */
const BH = (() => {
  const CAT = { off: 'Off-by-one', null: 'Null handling', ovf: 'Overflow', eq: 'equals vs ==', cme: 'Changing a list in a loop' };
  const KW = new Set('static public private final class enum void int long short byte char boolean double float new return if else for while do switch case default break continue try catch throw throws null true false instanceof this super'.split(' '));
  const ROUND = 10;
  let Q = null, round = null, idx = 0, score = 0, right = 0, t0 = 0, limit = 0, tick = null, answered = false;

  const load = () => Q ? Promise.resolve() : fetch('data/bugs.json').then(r => r.json()).then(j => { Q = j; });

  // Java syntax colouring, one line at a time.
  function hl(line) {
    let out = '', m;
    const re = /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])+')|(\b\d[\d_]*(?:\.\d+)?(?:e\d+)?[lLfFdD]?\b)|([A-Za-z_]\w*)|([\s\S])/g;
    while ((m = re.exec(line))) {
      if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="n">${esc(m[3])}</span>`;
      else if (m[4]) out += KW.has(m[4]) ? `<span class="k">${m[4]}</span>` : m[4];
      else out += esc(m[5]);
    }
    return out || ' ';
  }

  // Picks 10: two per category, harder after good rounds, missed snippets come back after one round.
  function choose() {
    const mem = Stats.get('bugs', 'm', {}), n = Stats.get('bugs', 'rounds', 0);
    const last = Stats.sessions('bugs').slice(-1)[0], acc = last ? last.right / last.n : .6;
    const want = acc >= .8 ? [0, 2, 4, 4] : acc < .5 ? [0, 4, 4, 2] : [0, 3, 4, 3];
    const weight = i => {
      const m = mem[i];
      if (!m) return 2 + Math.random();
      if (m.w && n - m.r >= 1) return 3 + Math.random();
      return Math.random() * Math.min(1, (n - m.r) / 6);
    };
    const pool = Q.map((q, i) => ({ q, i, w: weight(i) })).sort((a, b) => b.w - a.w);
    const picked = [], perCat = {}, perLvl = [0, 0, 0, 0], perKind = { line: 0, out: 0 };
    for (const pass of [0, 1]) for (const p of pool) {
      if (picked.length >= ROUND) break;
      if (picked.includes(p)) continue;
      if ((perCat[p.q.c] || 0) >= 2) continue;
      if (!pass && (perLvl[p.q.l] >= want[p.q.l] || perKind[p.q.k] >= 6)) continue;
      picked.push(p); perCat[p.q.c] = (perCat[p.q.c] || 0) + 1; perLvl[p.q.l]++; perKind[p.q.k]++;
    }
    return picked.sort((a, b) => a.q.l - b.q.l || Math.random() - .5).map(p => p.i);
  }

  function show(v) { $('bh-intro').hidden = v !== 'intro'; $('bh-play').hidden = v !== 'play'; $('bh-end').hidden = v !== 'end'; }

  function start() {
    round = choose(); idx = 0; score = right = 0;
    show('play'); ask();
  }

  function ask() {
    const q = Q[round[idx]], lines = q.code.split('\n');
    answered = false;
    $('bh-score').textContent = score;
    // The bug type stays hidden until the answer, so it gives nothing away.
    $('bh-q').textContent = `${idx + 1}/${round.length}`;
    $('bh-why').hidden = true; $('bh-next').hidden = true;
    const isLine = q.k === 'line';
    $('bh-ask').innerHTML = isLine ? `${esc(q.g)} <span class="mute">Tap the buggy line.</span>` : 'What does this print?';
    $('bh-code').innerHTML = lines.map((l, i) => isLine
      ? `<button class="jl" data-n="${i + 1}"><i>${i + 1}</i><span>${hl(l)}</span></button>`
      : `<div class="jl"><i>${i + 1}</i><span>${hl(l)}</span></div>`).join('');
    $('bh-opts').innerHTML = isLine ? '' : shuffle(q.opts.slice()).map((o, i) => `<button data-o="${esc(o)}">${esc(o)}</button>`).join('');
    clearInterval(tick);
    $('bh-bar').parentNode.hidden = !isLine; $('bh-clock').textContent = '';
    if (isLine) {
      limit = 10 + 2 * lines.length; t0 = performance.now();
      const step = () => {
        const left = limit - (performance.now() - t0) / 1000;
        $('bh-bar').style.width = Math.max(0, left / limit * 100) + '%';
        $('bh-clock').textContent = Math.max(0, Math.ceil(left)) + 's';
        if (left <= 0) answer(null);
      };
      step(); tick = setInterval(step, 250);
    }
    $('bh-code').scrollLeft = 0;
  }

  function answer(choice) {
    if (answered) return;
    answered = true; clearInterval(tick);
    const q = Q[round[idx]], i = round[idx];
    let ok, pts = 0;
    if (q.k === 'line') {
      ok = choice != null && q.bug.includes(choice);
      if (ok) pts = 10 + Math.round(5 * Math.max(0, 1 - (performance.now() - t0) / 1000 / limit));
      [...$('bh-code').children].forEach(b => {
        const n = +b.dataset.n;
        b.disabled = true;
        if (n === q.bug[0] || (ok && n === choice)) b.classList.add(ok ? 'ok' : 'bug');
        if (n === choice && !ok) b.classList.add('picked');
      });
    } else {
      ok = choice === q.ans;
      if (ok) pts = 10;
      [...$('bh-opts').children].forEach(b => {
        b.disabled = true;
        if (b.dataset.o === q.ans) b.classList.add('right');
        else if (b.dataset.o === choice) b.classList.add('wrong');
      });
    }
    $('bh-q').textContent = `${idx + 1}/${round.length} · ${CAT[q.c]}`;
    score += pts; if (ok) right++;
    $('bh-score').textContent = score;
    beep(ok ? 880 : 220, ok ? .12 : .25);
    const head = ok ? `Right, +${pts}` : choice == null ? 'Out of time' : 'Not quite';
    const fix = q.k === 'line' ? `<br><span class="mono">Fix line ${q.bug[0]}: ${esc(q.fix)}</span>` : '';
    $('bh-why').className = 'why' + (ok ? '' : ' bad');
    $('bh-why').innerHTML = `<b>${head}</b>${esc(q.why)}${fix}`;
    $('bh-why').hidden = false;
    $('bh-next').textContent = idx + 1 < round.length ? 'Next' : 'See result';
    $('bh-next').hidden = false; $('bh-next').focus({ preventScroll: true });
    // Per-snippet memory and per-category accuracy survive even if the round is abandoned.
    const mem = Stats.get('bugs', 'm', {}), n = Stats.get('bugs', 'rounds', 0);
    mem[i] = { r: n, w: ok ? 0 : 1, s: (mem[i] ? mem[i].s : 0) + 1 };
    Stats.set('bugs', 'm', mem);
    const cats = Stats.get('bugs', 'cats', {}), c = cats[q.c] || [0, 0];
    c[0] += ok ? 1 : 0; c[1]++; cats[q.c] = c;
    Stats.set('bugs', 'cats', cats);
  }

  function next() {
    if (++idx < round.length) return ask();
    finish();
  }

  function finish() {
    const n = round.length, rec = Stats.best('bugs', 'score', score);
    Stats.add('bugs', { s: score, right, n });
    Stats.set('bugs', 'rounds', Stats.get('bugs', 'rounds', 0) + 1);
    round = null;
    $('bh-end').innerHTML = `<h3>${rec ? 'New best: ' : 'Round score: '}${score}</h3><p>${right} of ${n} right. Best ${Stats.getBest('bugs', 'score')}.</p><button class="btn acc" id="bh-again">Next round</button>`;
    $('bh-again').onclick = start;
    show('end'); paint();
  }

  function paint() {
    const best = Stats.getBest('bugs', 'score'), ss = Stats.sessions('bugs'), last = ss[ss.length - 1];
    const cats = Stats.get('bugs', 'cats', {}), tot = Object.values(cats).reduce((a, c) => [a[0] + c[0], a[1] + c[1]], [0, 0]);
    strip('pg-bugs', { main: best != null ? String(best) : '–', label: 'Best round', cells: [[last ? String(last.s) : '–', 'Last round'], [tot[1] ? Math.round(tot[0] / tot[1] * 100) + '%' : '–', 'Accuracy']], series: Stats.series('bugs') });
    $('bh-meta').textContent = Q ? Q.length + ' snippets' : '';
    const rows = Object.keys(CAT).filter(k => cats[k] && cats[k][1]).map(k => [k, cats[k][0] / cats[k][1]]).sort((a, b) => a[1] - b[1]);
    $('bh-cats').innerHTML = rows.length ? '<div class="bars" style="margin-top:16px"><h3>By bug type</h3>' + rows.map(([k, p]) =>
      `<div class="brow"><span>${esc(CAT[k])}</span><span class="bt"><i style="width:${Math.round(p * 100)}%"></i></span><span>${Math.round(p * 100)}%</span></div>`).join('') + '</div>' : '';
  }

  $('bh-go').onclick = () => load().then(start).catch(() => { $('bh-intro').querySelector('p').textContent = 'Couldn\'t load the snippets. Open the app once with signal.'; });
  $('bh-next').onclick = next;
  $('bh-code').addEventListener('click', e => { const b = e.target.closest('button.jl'); if (b && !answered) answer(+b.dataset.n); });
  $('bh-opts').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !answered) answer(b.dataset.o); });

  CARDS.bugs = () => { const b = Stats.getBest('bugs', 'score'); return b != null ? { text: 'Best ' + b, trend: Stats.trend(Stats.series('bugs')) } : { text: '' }; };

  return {
    enter() {
      load().then(paint).catch(() => {});
      paint();
      if (round) { show('play'); if (!answered && Q[round[idx]].k === 'line') ask(); }
      else if ($('bh-end').hidden) show('intro');
    },
    // A round left halfway is dropped; answers already given still count towards accuracy.
    leave() { clearInterval(tick); if (round) { round = null; show('intro'); } },
    key(e) {
      if ($('bh-play').hidden) return;
      if (answered && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); return; }
      const n = +e.key;
      if (!answered && n >= 1 && n <= 9) {
        const q = Q[round[idx]];
        if (q.k === 'out') { const b = $('bh-opts').children[n - 1]; if (b) answer(b.dataset.o); }
        else if (n <= q.code.split('\n').length) answer(n);
      }
    }
  };
})();

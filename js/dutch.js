/* ================= DUTCH FLASHCARDS ================= */
// Spaced repetition. Level n waits IV[n] days. Right: up one level. Almost: same level, back tomorrow.
// Wrong: down two levels (never below 0), back tomorrow, and practised again later in the session.
const NL_IV = [0, 1, 3, 7, 16, 35];
const NL_LEARNED = 3;
const nlNorm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,!?;:"'’()]/g, ' ').replace(/\s+/g, ' ').trim();
const nlEn = s => nlNorm(s).replace(/^to /, '').replace(/^(the|a|an) /, '');
function nlLev(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
  {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    // Two swapped letters count as one slip.
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// state [level, due day] → new state for a result: 'right' | 'almost' | 'wrong'
function nlNext(st, res, today) {
  const l = st ? st[0] : 0;
  const add = (n) => { const d = new Date(today + 'T12:00'); d.setDate(d.getDate() + n); return dayKey(d); };
  if (res === 'right') { const n = Math.min(NL_IV.length - 1, l + 1); return [n, add(NL_IV[n])]; }
  if (res === 'almost') return [l, add(1)];
  const n = Math.max(0, l - 2); return [n, add(n === 0 ? 0 : 1)];
}
// Checks a typed Dutch answer against the accepted words: 'right' | 'almost' | 'wrong'.
function nlCheckNl(input, cands) {
  const m = nlNorm(input).match(/^(?:(de|het) )?(.+)$/);
  if (!m) return { r: 'wrong' };
  const art = m[1] || '', word = m[2];
  let best = { r: 'wrong' };
  for (const c of cands) {
    const target = nlNorm(c.nl);
    if (word === target || nlNorm(input) === target) {
      if (!c.a || art === c.a) return { r: 'right', c };
      best = { r: 'almost', c, why: art ? `It's ${c.a}, not ${art}.` : 'Add the article.' };
    } else if (best.r === 'wrong' && target.length >= 4 && nlLev(word, target) === 1) best = { r: 'almost', c, why: 'Check the spelling.' };
  }
  return best;
}
function nlCheckEn(input, en) {
  const x = nlEn(input);
  if (!x) return { r: 'wrong' };
  if (en.some(e => nlEn(e) === x)) return { r: 'right' };
  if (en.some(e => nlEn(e).length >= 4 && nlLev(nlEn(e), x) === 1)) return { r: 'almost', why: 'Check the spelling.' };
  return { r: 'wrong' };
}
// Streak by local calendar day.
function nlStreak(s, today) {
  s = s || { n: 0, last: '' };
  if (s.last === today) return s;
  return { n: s.last && dayDiff(s.last, today) === 1 ? s.n + 1 : 1, last: today };
}

const NL = (() => {
  let D = null, W = null, byEn = null, queue = [], pos = 0, cur = null, done = false, sess = null, voice = null;
  const id = w => (w.a ? w.a + ' ' : '') + w.nl;
  const full = id;
  const enText = w => w.en.join(', ') + (w.h ? ` (${w.h})` : '');

  const load = () => D ? Promise.resolve() : fetch('data/dutch.json').then(r => r.json()).then(j => {
    D = j;
    W = j.w.map(([nl, a, en, h, t]) => ({ nl, a, en, h, t: j.topics[t] }));
    byEn = {};
    W.forEach(w => w.en.forEach(e => { (byEn[nlEn(e)] = byEn[nlEn(e)] || []).push(w); }));
  });
  const st = () => Stats.get('dutch', 'w', {});

  function counts() {
    const s = st(), today = dayKey(), lv = [0, 0, 0, 0, 0, 0];
    let due = 0, learned = 0;
    for (const k in s) { lv[s[k][0]]++; if (s[k][0] >= NL_LEARNED) learned++; if (dayDiff(s[k][1], today) >= 0) due++; }
    return { lv, due, learned, seen: Object.keys(s).length, total: W ? W.length : (D ? D.w.length : 0) };
  }
  function streakNow() {
    const s = Stats.get('dutch', 'streak', null), today = dayKey();
    return s && (s.last === today || dayDiff(s.last, today) === 1) ? s.n : 0;
  }

  function build() {
    const s = st(), today = dayKey();
    const due = W.filter(w => s[id(w)] && dayDiff(s[id(w)][1], today) >= 0)
      .sort((a, b) => s[id(a)][1].localeCompare(s[id(b)][1]) || s[id(a)][0] - s[id(b)][0]).slice(0, 30);
    const fresh = W.filter(w => !s[id(w)]).slice(0, Math.max(0, Math.min(10, 30 - due.length)));
    const rev = shuffle(due.map(w => ({ w, k: 'type', dir: s[id(w)][0] <= 1 ? 'nl' : Math.random() < .5 ? 'nl' : 'en' })));
    const q = [];
    for (let i = 0; i < fresh.length; i += 3) {
      const g = fresh.slice(i, i + 3);
      g.forEach(w => q.push({ w, k: 'intro' }));
      shuffle(g.slice()).forEach(w => q.push({ w, k: 'mc' }));
      q.push(...rev.splice(0, 5));
    }
    return q.concat(rev);
  }

  function show(v) { $('nl-home').hidden = v !== 'home'; $('nl-play').hidden = v !== 'play'; $('nl-end').hidden = v !== 'end'; }

  function paint() {
    if (!W) return;
    const c = counts(), top = Math.max(1, ...c.lv), names = ['Today', '1 day', '3 days', '1 week', '16 days', '5 weeks'];
    $('nl-lvls').innerHTML = c.lv.map((n, i) => `<div><b>${n}</b><i style="height:${Math.round(n / top * 80)}%"></i><span>${names[i]}</span></div>`).join('');
    const fresh = Math.max(0, Math.min(10, 30 - Math.min(30, c.due), c.total - c.seen));
    $('nl-plan').textContent = c.due || fresh ? `${Math.min(30, c.due)} to review · ${fresh} new words` : 'All caught up. Come back tomorrow.';
    $('nl-go').disabled = !(c.due || fresh);
    $('nl-meta').textContent = c.total + ' words';
    strip('pg-dutch', { main: `${c.learned}/${c.total}`, label: 'Learned', cells: [[String(streakNow()), 'Day streak'], [String(c.due), 'Due now']], series: Stats.series('dutch') });
  }

  function start() {
    queue = build(); pos = 0; sess = { n: 0, right: 0 };
    if (!queue.length) return paint();
    show('play'); ask();
  }

  function speak() {
    if (!voice || !cur) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(full(cur.w)); u.voice = voice; u.lang = voice.lang; u.rate = .9; speechSynthesis.speak(u); } catch (e) {}
  }
  function findVoice() {
    try { voice = speechSynthesis.getVoices().find(v => /^nl/i.test(v.lang) && v.localService) || null; } catch (e) { voice = null; }
  }

  function ask() {
    cur = queue[pos]; done = false;
    const w = cur.w;
    $('nl-pos').textContent = `${pos + 1}/${queue.length}`;
    $('nl-bar').style.width = (pos / queue.length * 100) + '%';
    $('nl-fb').hidden = true; $('nl-next').hidden = true;
    const showNl = cur.k !== 'type' || cur.dir === 'nl';
    $('nl-say').hidden = !voice || !showNl;
    if (cur.k === 'intro') {
      $('nl-dir').textContent = 'New word';
      $('nl-card').innerHTML = `<small>${esc(w.t)}</small><h3 lang="nl">${esc(full(w))}</h3><p>${esc(enText(w))}</p>`;
      $('nl-ans').innerHTML = '<button class="btn pri" id="nl-ok">Got it</button>';
      $('nl-ok').onclick = next; $('nl-ok').focus({ preventScroll: true });
      return;
    }
    if (cur.k === 'mc') {
      $('nl-dir').textContent = 'Dutch → English';
      $('nl-card').innerHTML = `<small>${esc(w.t)}</small><h3 lang="nl">${esc(full(w))}</h3>`;
      const same = shuffle(W.filter(x => x !== w && x.t === w.t && nlEn(x.en[0]) !== nlEn(w.en[0])));
      const other = shuffle(W.filter(x => x !== w && x.t !== w.t && nlEn(x.en[0]) !== nlEn(w.en[0])));
      const opts = shuffle([w].concat(same.concat(other).slice(0, 3)));
      $('nl-ans').innerHTML = '<div class="opts">' + opts.map((x, i) => `<button data-i="${i}">${esc(x.en[0])}</button>`).join('') + '</div>';
      [...$('nl-ans').querySelectorAll('button')].forEach((b, i) => b.onclick = () => answerMc(opts[i], b));
      cur.opts = opts;
      return;
    }
    const toEn = cur.dir === 'nl';
    $('nl-dir').textContent = (cur.practice ? 'Practice · ' : '') + (toEn ? 'Dutch → English' : 'English → Dutch');
    $('nl-card').innerHTML = toEn
      ? `<small>${esc(w.t)}</small><h3 lang="nl">${esc(full(w))}</h3>`
      : `<small>${esc(w.t)}${w.a ? ' · noun, include de or het' : ''}</small><h3>${esc(enText(w))}</h3>`;
    $('nl-ans').innerHTML = `<form id="nl-form" autocomplete="off"><input id="nl-in" lang="${toEn ? 'en' : 'nl'}" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${toEn ? 'In English' : 'In Dutch'}" aria-label="Your answer"></form><div class="row"><button class="btn" id="nl-idk">Don't know</button><button class="btn pri" id="nl-check">Check</button></div>`;
    $('nl-form').onsubmit = e => { e.preventDefault(); answerType($('nl-in').value); };
    $('nl-check').onclick = () => answerType($('nl-in').value);
    $('nl-idk').onclick = () => answerType('');
    setTimeout(() => { const i = $('nl-in'); if (i) i.focus(); }, 30);
  }

  function answerMc(pick, btn) {
    if (done) return;
    const w = cur.w, ok = pick === w;
    [...$('nl-ans').querySelectorAll('button')].forEach((b, i) => { b.disabled = true; if (cur.opts[i] === w) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    result(ok ? 'right' : 'wrong', ok ? '' : `${full(w)} = ${enText(w)}`);
  }

  function answerType(v) {
    if (done) return;
    const w = cur.w;
    let r;
    if (cur.dir === 'nl') r = nlCheckEn(v, w.en);
    else r = nlCheckNl(v, byEn[nlEn(w.en[0])] || [w]);
    const inp = $('nl-in'); if (inp) inp.disabled = true;
    $('nl-check').disabled = $('nl-idk').disabled = true;
    const other = r.c && r.c !== w ? ` Also right: ${full(w)}.` : '';
    result(r.r, r.r === 'right' ? other.trim() : `${full(w)} = ${enText(w)}`, r.why);
  }

  function result(res, detail, why) {
    done = true;
    const w = cur.w, today = dayKey();
    if (!cur.practice) {
      const s = st(), k = id(w);
      if (cur.k === 'mc') s[k] = res === 'right' ? [1, nlNext([0], 'right', today)[1]] : [0, today];
      else s[k] = nlNext(s[k], res, today);
      Stats.set('dutch', 'w', s);
      sess.n++; if (res === 'right') sess.right++;
      const sk = nlStreak(Stats.get('dutch', 'streak', null), today);
      Stats.set('dutch', 'streak', sk); Stats.best('dutch', 'streak', sk.n);
    }
    // A miss comes back as practice a few cards later, at most twice per word in a session.
    const again = queue.filter(q => q.w === w && q.practice).length;
    if (res === 'wrong' && again < 2) queue.splice(Math.min(queue.length, pos + 4), 0, { w, k: cur.k === 'mc' ? 'mc' : 'type', dir: cur.dir || 'nl', practice: true });
    beep(res === 'right' ? 880 : res === 'almost' ? 600 : 220, res === 'wrong' ? .25 : .12);
    const fb = $('nl-fb');
    fb.className = 'fb' + (res === 'almost' ? ' almost' : res === 'wrong' ? ' bad' : '');
    fb.innerHTML = `<b>${res === 'right' ? 'Right' : res === 'almost' ? 'Almost' : 'Not quite'}</b>${why ? esc(why) + ' ' : ''}${esc(detail || `${full(w)} = ${enText(w)}`)}`;
    fb.hidden = false;
    $('nl-say').hidden = !voice;
    $('nl-next').textContent = pos + 1 < queue.length ? 'Next' : 'Finish';
    $('nl-next').hidden = false; $('nl-next').focus({ preventScroll: true });
  }

  function next() {
    if (++pos < queue.length) return ask();
    finish();
  }

  function record() {
    if (sess && sess.n) Stats.add('dutch', { s: counts().learned, n: sess.n, right: sess.right });
    sess = null;
  }

  function finish() {
    const n = sess ? sess.n : 0, right = sess ? sess.right : 0;
    record();
    const c = counts();
    $('nl-end').innerHTML = `<h3>Session done</h3><p>${right} of ${n} right. ${c.learned} of ${c.total} words learned. Day streak: ${streakNow()}.</p><button class="btn acc" id="nl-home-b">Back to overview</button>`;
    $('nl-home-b').onclick = () => { show('home'); paint(); };
    cur = null; queue = [];
    show('end'); paint();
  }

  $('nl-go').onclick = () => load().then(start);
  $('nl-next').onclick = next;
  $('nl-say').onclick = speak;
  try { speechSynthesis.addEventListener('voiceschanged', findVoice); } catch (e) {}
  document.addEventListener('visibilitychange', () => { if (document.hidden && sess && sess.n) { record(); sess = { n: 0, right: 0 }; } });

  CARDS.dutch = () => {
    const s = Stats.get('dutch', 'w', null);
    if (!s || !Object.keys(s).length) return { text: '' };
    const total = D ? D.w.length : Stats.get('dutch', 'total', 0);
    let learned = 0; for (const k in s) if (s[k][0] >= NL_LEARNED) learned++;
    return { text: `${learned}/${total || '?'} learned`, trend: Stats.trend(Stats.series('dutch')) };
  };

  return {
    enter() {
      findVoice();
      if (!queue.length && $('nl-end').hidden) show('home');
      load().then(() => { Stats.set('dutch', 'total', W.length); paint(); if (cur && !$('nl-play').hidden && !done) ask(); })
        .catch(() => { $('nl-plan').textContent = 'Couldn\'t load the words. Open the app once with signal.'; });
    },
    leave() { record(); queue = []; cur = null; show('home'); try { speechSynthesis.cancel(); } catch (e) {} },
    key(e) {
      if ($('nl-play').hidden || !cur) return;
      if (done && e.key === 'Enter' && document.activeElement !== $('nl-next')) { e.preventDefault(); next(); return; }
      if (!done && cur.k === 'mc' && e.key >= '1' && e.key <= '4') { const b = $('nl-ans').querySelectorAll('button')[+e.key - 1]; if (b) b.click(); }
    }
  };
})();

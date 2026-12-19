/* ---------- PACE BRAIN ---------- */
const DIST = [[5, '5 km'], [10, '10 km'], [21.0975, 'Half marathon'], [42.195, 'Marathon'], [3, '3 km'], [15, '15 km']];
function choices(ans, step, f) {
  const set = new Set([f(ans)]);
  for (const o of shuffle([-3, -2, -1, 1, 2, 3])) { if (set.size >= 4) break; const v = ans + o * step; if (v > 0) set.add(f(v)); }
  return { a: f(ans), o: shuffle([...set]) };
}
const GENS = [
  () => { const [d, l] = pick(DIST), p = rnd(42, 84) * 5, a = d * p; return { s: 'Finish time?', t: l, p: `at ${fmt(p)} /km`, ...choices(a, d * 8, fmt) }; },
  () => { const [d, l] = pick(DIST.slice(0, 3)), p = rnd(42, 84) * 5; return { s: 'Pace per km?', t: l, p: `in ${fmt(d * p)}`, ...choices(p, 6, v => fmt(v) + ' /km') }; },
  () => { const pm = rnd(66, 120) * 5; return { s: 'Same pace per km?', t: `${fmt(pm)} per mile`, p: '1 mile = 1.609 km', ...choices(pm / 1.609344, 9, v => fmt(v) + ' /km') }; },
  () => { const k = rnd(16, 36) / 2; return { s: 'Treadmill pace?', t: `${k.toFixed(1)} km/h`, p: 'per km', ...choices(3600 / k, 9, v => fmt(v) + ' /km') }; },
  () => { const p = rnd(42, 84) * 5; return { s: 'Speed?', t: `${fmt(p)} /km`, p: 'in km/h', ...choices(3600 / p, .6, v => v.toFixed(1) + ' km/h') }; }
];
let pb = null, pbTimer = null;
function pbBest() { const b = Stats.getBest('pace', 'score') || 0; $('pb-best').textContent = b ? 'Best ' + b : ''; pbStrip(); return b; }
function pbStrip() {
  const ss = Stats.sessions('pace'), last = ss[ss.length - 1];
  strip('pg-pace', { main: String(Stats.getBest('pace', 'score') || 0), label: 'Best', cells: [[last ? String(last.s) : '–', 'Last'], [last && last.tries ? Math.round(last.right / last.tries * 100) + '%' : '–', 'Last accuracy']], series: Stats.series('pace') });
}
CARDS.pace = () => { const b = Stats.getBest('pace', 'score'); return { text: b ? 'Best ' + b : '', trend: Stats.trend(Stats.series('pace')) }; };
function pbNext() {
  const q = pick(GENS)();
  pb.q = q; pb.lock = false;
  $('pb-q').innerHTML = `<small>${q.s}</small><h3>${q.t}</h3><p>${q.p}</p>`;
  $('pb-opts').innerHTML = q.o.map(o => `<button>${o}</button>`).join('');
}
function pbStart() {
  pb = { score: 0, streak: 0, right: 0, tries: 0, left: 60, end: Date.now() + 60000 };
  $('pb-intro').hidden = true; $('pb-end').hidden = true; $('pb-play').hidden = false;
  $('pb-score').textContent = 0; $('pb-streak').textContent = 0;
  pbNext(); clearInterval(pbTimer); pbTimer = setInterval(pbTick, 200); pbTick();
}
function pbTick() {
  const left = Math.max(0, (pb.end - Date.now()) / 1000);
  $('pb-clock').textContent = Math.ceil(left); $('pb-clock').classList.toggle('low', left <= 10);
  $('pb-bar').style.width = (left / 60 * 100) + '%';
  if (left <= 0) pbFinish();
}
function pbFinish() {
  clearInterval(pbTimer); pbTimer = null;
  const prev = Stats.getBest('pace', 'score') || 0, rec = pb.score > prev;
  Stats.add('pace', { s: pb.score, right: pb.right, tries: pb.tries });
  Stats.best('pace', 'score', pb.score);
  $('pb-play').hidden = true; const e = $('pb-end'); e.hidden = false;
  e.innerHTML = `<div class="bignum">${pb.score}</div><h3>${rec ? 'New best!' : 'Time'}</h3><p>${pb.right} of ${pb.tries} right${pb.tries ? ` (${Math.round(pb.right / pb.tries * 100)}%)` : ''}. Best ${Math.max(prev, pb.score)}.</p><button class="btn acc" id="pb-again">Go again</button>`;
  $('pb-again').onclick = pbStart; pbBest();
}
$('pb-go').onclick = pbStart;
$('pb-opts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !pb || pb.lock || !pbTimer) return;
  pb.lock = true; pb.tries++;
  const ok = b.textContent === pb.q.a;
  if (ok) { pb.right++; pb.streak++; pb.score += 1 + (pb.streak >= 5 ? 1 : 0); b.classList.add('right'); }
  else { pb.streak = 0; pb.end -= 3000; b.classList.add('wrong'); [...$('pb-opts').children].forEach(x => { if (x.textContent === pb.q.a) x.classList.add('right'); }); }
  $('pb-score').textContent = pb.score; $('pb-streak').textContent = pb.streak;
  setTimeout(() => { if (pbTimer) pbNext(); }, ok ? 350 : 900);
});
const PB = {
  enter() { pbBest(); if (!pbTimer) { $('pb-intro').hidden = !$('pb-end').hidden; $('pb-play').hidden = true; } },
  leave() { if (pbTimer) { clearInterval(pbTimer); pbTimer = null; $('pb-play').hidden = true; $('pb-end').hidden = true; $('pb-intro').hidden = false; } },
  key(e) { const k = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]; if (k != null && pbTimer) $('pb-opts').children[k]?.click(); else if (e.key === 'Enter' && !pbTimer) pbStart(); }
};

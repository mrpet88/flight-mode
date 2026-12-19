/* ---------- WORD SCRAMBLE ---------- */
const WORDS = {
  'Travel': 'PASSPORT LUGGAGE BOARDING RUNWAY TAKEOFF LANDING COCKPIT LAYOVER AIRPORT TERMINAL CUSTOMS SUITCASE JETLAG PILOT CABIN AISLE WINDOW HORIZON ALTITUDE COMPASS ITINERARY SOUVENIR JOURNEY VOYAGE TICKET VISA DEPARTURE ARRIVAL GATE PROPELLER HELICOPTER BACKPACK HOSTEL CRUISE TOURIST POSTCARD SEATBELT TRAY BLANKET HEADPHONES CAPTAIN AIRLINE ESCALATOR SECURITY BAGGAGE CARRYON SNACKS'.split(' '),
  'Training': 'SQUAT DEADLIFT BENCH PLANK LUNGE BARBELL DUMBBELL KETTLEBELL PROTEIN RECOVERY STRETCH TEMPO INTERVAL SPRINT MARATHON STRIDE CADENCE TAPER STAMINA ENDURANCE MUSCLE CARDIO HAMSTRING QUADRICEPS GLUTES TRICEPS BICEPS DELTOID PULLUP PUSHUP WARMUP COOLDOWN HYDRATION FARTLEK THRESHOLD HILLS TRAINERS STOPWATCH PERSONAL RECORD SPLITS MILEAGE MOBILITY SUPERSET REPS ROWING LACTATE'.split(' '),
  'Cities': 'AMSTERDAM ATHENS LISBON TOKYO SYDNEY BERLIN MADRID PARIS LONDON ROME VIENNA PRAGUE DUBLIN OSLO HELSINKI ISTANBUL CAIRO NAIROBI TORONTO CHICAGO BOSTON SEATTLE DENVER MIAMI HAVANA LIMA BOGOTA SANTIAGO MUMBAI DELHI BANGKOK HANOI SEOUL BEIJING SHANGHAI SINGAPORE JAKARTA MANILA AUCKLAND DUBAI DOHA ROTTERDAM UTRECHT BRUSSELS COPENHAGEN STOCKHOLM ZURICH MILAN BARCELONA NAPLES'.split(' ')
};
const ALL = Object.entries(WORDS).flatMap(([c, ws]) => ws.map(w => ({ w, c })));
let ws = null, wsStats = S.get('ws', { score: 0, streak: 0, best: 0 }), wsRecent = [], wsSess = { pts: 0, n: 0 };
function wsNew() {
  let it; do { it = pick(ALL); } while (wsRecent.includes(it.w));
  wsRecent.push(it.w); if (wsRecent.length > 40) wsRecent.shift();
  let letters; do { letters = shuffle(it.w.split('')); } while (letters.join('') === it.w && new Set(it.w).size > 1);
  ws = { ...it, tiles: letters.map((ch, id) => ({ ch, id })), ans: [], hints: 0, lock: false };
  $('ws-reveal').textContent = ''; wsRender();
}
function wsRender() {
  $('ws-cat').textContent = ws.c; $('ws-streak').textContent = wsStats.streak; $('ws-best').textContent = wsStats.best; $('ws-score').textContent = wsStats.score;
  const sl = $('ws-slots'); sl.className = 'slots';
  sl.innerHTML = ws.w.split('').map((_, k) => { const id = ws.ans[k]; return `<button class="slot${id != null ? ' f' : ''}" data-k="${k}" aria-label="slot ${k + 1}">${id != null ? ws.tiles[id].ch : ''}</button>`; }).join('');
  $('ws-pool').innerHTML = ws.tiles.map(t => `<button class="tl${ws.ans.includes(t.id) ? ' used' : ''}" data-id="${t.id}">${t.ch}</button>`).join('');
}
function wsCheck() {
  if (ws.ans.length < ws.w.length) return;
  const got = ws.ans.map(id => ws.tiles[id].ch).join('');
  if (got === ws.w) {
    ws.lock = true; const pts = Math.max(1, ws.w.length - 2 * ws.hints);
    wsStats.score += pts; wsStats.streak++; wsStats.best = Math.max(wsStats.best, wsStats.streak); S.set('ws', wsStats);
    wsSess.pts += pts; wsSess.n++; Stats.best('words', 'streak', wsStats.streak); wsStrip();
    $('ws-slots').classList.add('win'); $('ws-reveal').textContent = '+' + pts; beep(880, .1);
    $('ws-score').textContent = wsStats.score;
    setTimeout(wsNew, 800);
  } else {
    const sl = $('ws-slots'); sl.classList.remove('shake'); void sl.offsetWidth; sl.classList.add('shake');
  }
}
function wsAdd(id) { if (ws.lock || ws.ans.includes(id) || ws.ans.length >= ws.w.length) return; ws.ans.push(id); wsRender(); wsCheck(); }
$('ws-pool').addEventListener('click', e => { const b = e.target.closest('.tl'); if (b) wsAdd(+b.dataset.id); });
$('ws-slots').addEventListener('click', e => { const b = e.target.closest('.slot'); if (!b || ws.lock) return; const k = +b.dataset.k; if (k < ws.ans.length) { ws.ans.splice(k, 1); wsRender(); } });
$('ws-clear').onclick = () => { if (ws.lock) return; ws.ans = []; wsRender(); };
$('ws-hint').onclick = () => {
  if (ws.lock) return;
  const k = Math.min(ws.w.length, ws.hints + 1); ws.hints = k;
  ws.ans = []; const used = new Set();
  for (let i = 0; i < k; i++) { const t = ws.tiles.find(t => t.ch === ws.w[i] && !used.has(t.id)); used.add(t.id); ws.ans.push(t.id); }
  wsRender(); wsCheck();
};
$('ws-skip').onclick = () => { if (ws.lock) return; ws.lock = true; wsStats.streak = 0; S.set('ws', wsStats); $('ws-reveal').textContent = ws.w; setTimeout(wsNew, 1300); };
function wsEnd() { if (wsSess.n) { Stats.add('words', { s: wsSess.pts, n: wsSess.n }); wsSess = { pts: 0, n: 0 }; } }
function wsStrip() {
  strip('pg-words', { main: String(Stats.getBest('words', 'streak') || 0), label: 'Best streak', cells: [[String(wsStats.streak), 'Streak now'], [String(wsSess.pts), 'Points today']], series: Stats.series('words') });
}
CARDS.words = () => { const b = Stats.getBest('words', 'streak'); return { text: b ? 'Streak ' + b : '', trend: Stats.trend(Stats.series('words')) }; };
document.addEventListener('visibilitychange', () => { if (document.hidden) wsEnd(); });
const WS = {
  enter() { if (!ws) wsNew(); else wsRender(); wsStrip(); },
  leave() { wsEnd(); },
  key(e) {
    if (!ws || ws.lock) return;
    if (e.key === 'Backspace') { ws.ans.pop(); return wsRender(); }
    const ch = e.key.toUpperCase(); if (!/^[A-Z]$/.test(ch)) return;
    const t = ws.tiles.find(t => t.ch === ch && !ws.ans.includes(t.id)); if (t) wsAdd(t.id);
  }
};

/* ---------- SEAT STRETCH ---------- */
const MOVES = [
  ['Ankle pumps', 30, 'Heels on the floor, lift your toes up high, then point them down. Keep a steady rhythm.'],
  ['Ankle circles', 30, 'Lift one foot a little and draw slow circles. Switch direction, then switch feet halfway.'],
  ['Seated march', 30, 'Sit tall and lift one knee a few centimetres, lower it, then the other.'],
  ['Calf raises', 30, 'Feet flat, press up onto the balls of your feet, hold a second, lower slowly.'],
  ['Glute squeezes', 30, 'Squeeze your glutes for three seconds, then relax for three.'],
  ['Shoulder rolls', 30, 'Roll both shoulders up, back and down in big slow circles. Reverse halfway.'],
  ['Neck stretch, left', 20, 'Tilt your left ear towards your left shoulder. Let the right shoulder sink.'],
  ['Neck stretch, right', 20, 'Tilt your right ear towards your right shoulder. Let the left shoulder sink.'],
  ['Seated twist, left', 20, 'Sit tall, hold the left armrest and gently turn your chest to the left.'],
  ['Seated twist, right', 20, 'Same to the right. Breathe out as you turn.'],
  ['Chest opener', 30, 'Hold the back of the seat or clasp your hands behind you, squeeze your shoulder blades together and lift your chest.'],
  ['Forward fold', 30, 'Feet flat, hinge forward from the hips with a long back and let your arms hang by your shins.'],
  ['Hands and wrists', 30, 'Circle your wrists both ways, then spread your fingers wide and make a fist, ten times.'],
  ['Box breathing', 40, 'Breathe in for four, hold for four, out for four, hold for four.']
];
let st = { i: 0, left: MOVES[0][1], run: false, snd: S.get('snd', true) }, stTimer = null, wake = null;
$('st-list').innerHTML = MOVES.map((m, i) => `<li><button data-i="${i}"><span>${m[0]}</span><span>${m[1]}s</span></button></li>`).join('');
function stRender() {
  const [name, secs, how] = MOVES[st.i];
  $('st-n').textContent = st.left; $('st-name').textContent = name; $('st-how').textContent = how;
  $('st-step').textContent = `Move ${st.i + 1} of ${MOVES.length}`;
  $('st-arc').style.strokeDashoffset = 326.7 * (1 - st.left / secs);
  $('st-go').textContent = st.run ? 'Pause' : (st.i === 0 && st.left === secs ? 'Start' : 'Resume');
  $('st-snd').textContent = st.snd ? 'Sound on' : 'Sound off';
  [...$('st-list').querySelectorAll('button')].forEach((b, i) => { b.classList.toggle('cur', i === st.i); b.classList.toggle('done', i < st.i); });
}
function stGo(i) { st.i = Math.max(0, Math.min(MOVES.length - 1, i)); st.left = MOVES[st.i][1]; stRender(); }
async function stWake(on) { try { if (on && 'wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); else if (!on && wake) { await wake.release(); wake = null; } } catch (e) {} }
function stToggle() {
  st.run = !st.run;
  clearInterval(stTimer);
  if (st.run) {
    stWake(true);
    stTimer = setInterval(() => {
      st.left--;
      if (st.left <= 3 && st.left > 0 && st.snd) beep(660, .08);
      if (st.left <= 0) {
        if (st.snd) beep(990, .25);
        if (st.i === MOVES.length - 1) { st.run = false; clearInterval(stTimer); stWake(false); stGo(0); Stats.add('stretch', { s: MOVES.reduce((a, m) => a + m[1], 0) }); stStrip(); $('st-step').textContent = 'Routine done. Nice work.'; return; }
        stGo(st.i + 1); return;
      }
      stRender();
    }, 1000);
  } else stWake(false);
  stRender();
}
$('st-go').onclick = stToggle;
$('st-prev').onclick = () => stGo(st.i - 1);
$('st-next').onclick = () => stGo(st.i + 1);
$('st-snd').onclick = () => { st.snd = !st.snd; S.set('snd', st.snd); stRender(); };
$('st-list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) stGo(+b.dataset.i); });
function stStrip() {
  const ss = Stats.sessions('stretch'), today = dayKey(), wk = ss.filter(s => dayDiff(dayKey(new Date(s.t)), today) < 7).length;
  strip('pg-stretch', { main: String(ss.length), label: 'Routines done', cells: [[String(wk), 'Last 7 days'], [ss.length ? dayKey(new Date(ss[ss.length - 1].t)).slice(5).replace('-', '/') : '–', 'Last done']] });
}
CARDS.stretch = () => { const n = Stats.sessions('stretch').length; return { text: n ? n + ' done' : fmt(MOVES.reduce((a, m) => a + m[1], 0)) }; };
const ST = {
  enter() { stRender(); stStrip(); },
  leave() { if (st.run) stToggle(); },
  key(e) { if (e.key === ' ') { e.preventDefault(); stToggle(); } else if (e.key === 'ArrowRight') stGo(st.i + 1); else if (e.key === 'ArrowLeft') stGo(st.i - 1); }
};

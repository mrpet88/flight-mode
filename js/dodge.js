/* ---------- STORM DODGER ---------- */
const cv = $('dg-cv'), ctx = cv.getContext('2d');
let W = 0, H = 0, dg = null, dgRaf = 0, dgLast = 0, keys = {};
const haze = [...Array(7)].map(() => ({ x: Math.random(), y: Math.random(), r: 30 + Math.random() * 50, s: .25 + Math.random() * .2 }));
function dgSize() { const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (!dgRaf) dgDraw(); }
const dgRO = new ResizeObserver(dgSize); dgRO.observe(cv);
function dgReset() { dg = { px: W / 2, tx: W / 2, obs: [], stars: [], t: 0, score: 0, spawn: 0, sspawn: 1.2, run: true, over: false }; }
function dgBest() { return Stats.getBest('dodge', 'score') || 0; }
function dgStrip() {
  const ss = Stats.sessions('dodge'), last = ss[ss.length - 1];
  strip('pg-dodge', { main: String(dgBest()), label: 'Best', cells: [[last ? String(last.s) : '–', 'Last'], [String(ss.length), 'Flights']], series: Stats.series('dodge') });
}
CARDS.dodge = () => { const b = dgBest(); return { text: b ? 'Best ' + b : '', trend: Stats.trend(Stats.series('dodge')) }; };
function plane(x, y, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(6, 14, 30, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(32, 10); ctx.lineTo(32, 16); ctx.lineTo(0, 9); ctx.lineTo(-32, 16); ctx.lineTo(-32, 10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(13, 31); ctx.lineTo(13, 35); ctx.lineTo(0, 31); ctx.lineTo(-13, 35); ctx.lineTo(-13, 31); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 4, 6.5, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffc928'; ctx.fillRect(30, 9, 3, 8); ctx.fillRect(-33, 9, 3, 8);
  ctx.fillStyle = '#1f6fe0'; ctx.beginPath(); ctx.ellipse(0, -16, 3.5, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c8d2df'; ctx.fillRect(12, 6, 5, 8); ctx.fillRect(-17, 6, 5, 8);
  ctx.restore();
}
function cloudParts(o) { return [[o.x, o.y, o.r], [o.x - o.r * .75, o.y + o.r * .3, o.r * .68], [o.x + o.r * .75, o.y + o.r * .3, o.r * .68]]; }
function star(x, y, r, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#ffc928'; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, t = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function dgDraw() {
  if (!W) return;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f8cff'); g.addColorStop(1, '#a9d6ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  for (const h of haze) { ctx.beginPath(); ctx.ellipse(h.x * W, h.y * H, h.r, h.r * .35, 0, 0, 7); ctx.fill(); }
  if (!dg) { plane(W / 2, H - 90, 0); return; }
  for (const s of dg.stars) star(s.x, s.y, 12, s.a);
  for (const o of dg.obs) {
    const parts = cloudParts(o);
    ctx.fillStyle = '#4f5d75'; for (const [x, y, r] of parts) { ctx.beginPath(); ctx.arc(x, y + 4, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6b7a93'; for (const [x, y, r] of parts) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    if (o.bolt) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(o.x, o.y + o.r * .6); ctx.lineTo(o.x - 6, o.y + o.r + 10); ctx.lineTo(o.x + 4, o.y + o.r + 10); ctx.lineTo(o.x - 4, o.y + o.r + 26); ctx.stroke(); }
  }
  plane(dg.px, H - 90, Math.max(-.35, Math.min(.35, (dg.tx - dg.px) / 120)));
}
function dgLoop(ts) {
  const dt = Math.min(.033, (ts - (dgLast || ts)) / 1000); dgLast = ts;
  if (dg && dg.run) {
    dg.t += dt;
    const sp = Math.min(560, 170 + dg.t * 7), sc = Math.min(1.2, Math.max(.75, W / 420));
    if (keys.ArrowLeft || keys.a) dg.tx -= 460 * dt;
    if (keys.ArrowRight || keys.d) dg.tx += 460 * dt;
    dg.tx = Math.max(34, Math.min(W - 34, dg.tx));
    dg.px += (dg.tx - dg.px) * Math.min(1, dt * 12);
    dg.spawn -= dt; dg.sspawn -= dt;
    if (dg.spawn <= 0) { dg.spawn = Math.max(.32, 1.05 - dg.t * .018); const r = rnd(18, 32) * sc; dg.obs.push({ x: rnd(r, W - r), y: -r * 2, r, bolt: Math.random() < .25, v: sp * (.85 + Math.random() * .3) }); }
    if (dg.sspawn <= 0) { dg.sspawn = 1.4 + Math.random(); dg.stars.push({ x: rnd(30, W - 30), y: -20, a: 0 }); }
    for (const o of dg.obs) o.y += o.v * dt;
    for (const s of dg.stars) { s.y += sp * .8 * dt; s.a += dt * 3; }
    for (const h of haze) { h.y += sp * h.s * dt / H; if (h.y > 1.15) { h.y = -.15; h.x = Math.random(); } }
    dg.obs = dg.obs.filter(o => o.y < H + 60); dg.stars = dg.stars.filter(s => s.y < H + 30 && !s.got);
    dg.score += dt * 10;
    const py = H - 90, body = [[dg.px, py - 10, 9], [dg.px, py + 12, 8], [dg.px - 20, py + 10, 7], [dg.px + 20, py + 10, 7]];
    hit: for (const o of dg.obs) for (const [x, y, r] of cloudParts(o)) for (const [bx, by, br] of body) { if ((x - bx) ** 2 + (y - by) ** 2 < (r * .88 + br) ** 2) { dgCrash(); break hit; } }
    for (const s of dg.stars) if ((s.x - dg.px) ** 2 + (s.y - py) ** 2 < 36 ** 2) { s.got = true; dg.score += 25; beep(1200, .08); }
    $('dg-score').textContent = Math.floor(dg.score);
  }
  dgDraw();
  dgRaf = dg && dg.run ? requestAnimationFrame(dgLoop) : 0;
}
function dgCrash() {
  dg.run = false; dg.over = true; beep(180, .35);
  const s = Math.floor(dg.score), b = dgBest(), rec = s > b; Stats.add('dodge', { s, d: Math.round(dg.t) }); Stats.best('dodge', 'score', s);
  dgOverlay(rec ? 'New best!' : 'Turbulence!', `Score ${s}. Best ${Math.max(s, b)}.`, 'Fly again');
}
function dgOverlay(h, p, btn) { const o = $('dg-over'); o.hidden = false; o.innerHTML = `<div><h3>${h}</h3><p>${p}</p><div class="pg dark" id="pg-dodge"></div><button class="btn acc" id="dg-go">${btn}</button></div>`; $('dg-go').onclick = dgGo; dgStrip(); }
function dgGo() { $('dg-over').hidden = true; if (!dg || dg.over) dgReset(); dg.run = true; dgLast = 0; if (!dgRaf) dgRaf = requestAnimationFrame(dgLoop); }
function dgPause() { if (dg && dg.run) { dg.run = false; cancelAnimationFrame(dgRaf); dgRaf = 0; dgOverlay('Paused', `Score ${Math.floor(dg.score)}`, 'Resume'); } }
$('dg-go').onclick = dgGo;
const steer = e => { if (dg && dg.run) dg.tx = e.clientX - cv.getBoundingClientRect().left; };
cv.addEventListener('pointerdown', e => { steer(e); cv.setPointerCapture?.(e.pointerId); });
cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') steer(e); });
const DG = {
  enter() { dgSize(); dgStrip(); const b = dgBest(); if (!dg || dg.over) $('dg-score').textContent = b ? 'Best ' + b : '0'; },
  leave() { dgPause(); },
  key(e) { if (e.type === 'keydown' && (e.key === ' ' || e.key === 'Enter') && !$('dg-over').hidden) { e.preventDefault(); dgGo(); } }
};

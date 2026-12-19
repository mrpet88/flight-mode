// Picks ~2,000 puzzles from the raw pool: even rating bands, 1-4 player moves,
// every move legal in chess.js, varied themes. Run: node tools/build-puzzles.mjs <pool.json>
import fs from 'node:fs';
import { Chess } from '../vendor/chess.mjs';

const pool = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const PER_BAND = 223;
const GENERIC = new Set(['opening', 'middlegame', 'endgame', 'short', 'long', 'veryLong', 'oneMove', 'crushing', 'advantage', 'equality', 'master', 'masterVsMaster', 'superGM', 'mate']);

function valid(p) {
  const mv = p.moves.split(' ');
  if (mv.length < 2 || mv.length > 8 || mv.length % 2) return false;
  try {
    const c = new Chess(p.fen);
    for (const m of mv) c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
    return true;
  } catch (e) { return false; }
}

const seen = new Set(), bands = {};
let bad = 0;
for (const p of pool) {
  if (seen.has(p.id)) continue; seen.add(p.id);
  if (!valid(p)) { bad++; continue; }
  const b = Math.floor((p.rating - 600) / 200);
  (bands[b] ||= []).push(p);
}

const out = [];
for (const b of Object.keys(bands).sort((x, y) => x - y)) {
  const list = bands[b].sort((x, y) => (y.pop * Math.log(y.plays)) - (x.pop * Math.log(x.plays)));
  const cap = Math.ceil(PER_BAND * 0.25), count = {};
  const picked = [];
  for (const p of list) {
    if (picked.length >= PER_BAND) break;
    const motif = p.themes.find(t => !GENERIC.has(t)) || 'other';
    if ((count[motif] || 0) >= cap) continue;
    count[motif] = (count[motif] || 0) + 1;
    picked.push(p);
  }
  for (const p of list) { if (picked.length >= PER_BAND) break; if (!picked.includes(p)) picked.push(p); }
  console.log(`band ${600 + b * 200}: ${bands[b].length} valid, picked ${picked.length}`);
  out.push(...picked);
}
out.sort((a, b) => a.rating - b.rating);
const data = out.map(p => [p.id, p.fen, p.moves, p.rating, p.themes.filter(t => !GENERIC.has(t) || t === 'mate').join(' ')]);
fs.writeFileSync(new URL('../data/puzzles.json', import.meta.url), '[\n' + data.map(d => JSON.stringify(d)).join(',\n') + '\n]\n');
const themes = {};
for (const d of data) for (const t of d[4].split(' ').filter(Boolean)) themes[t] = (themes[t] || 0) + 1;
console.log('invalid', bad, 'written', data.length);
console.log('top themes', Object.entries(themes).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([t, n]) => t + ':' + n).join(' '));

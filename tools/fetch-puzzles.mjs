// Fetches Lichess puzzles (CC0) from the Hugging Face copy of the Lichess puzzle database
// and writes a raw pool to the path given. Run: node tools/fetch-puzzles.mjs <out.json>
import fs from 'node:fs';

const out = process.argv[2];
const BANDS = [];
for (let r = 600; r < 2400; r += 200) BANDS.push([r, r + 200]);
const PAGES = 5, LEN = 100;
const base = 'https://datasets-server.huggingface.co/filter';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pool = [];

for (const [lo, hi] of BANDS) {
  const where = `"Rating">=${lo} AND "Rating"<${hi} AND "Popularity">=90 AND "NbPlays">=1000 AND "RatingDeviation"<=80`;
  for (let p = 0; p < PAGES; p++) {
    const q = new URLSearchParams({ dataset: 'Lichess/chess-puzzles', config: 'default', split: 'train', where, offset: String(p * 997), length: String(LEN) });
    for (let tries = 0; tries < 4; tries++) {
      try {
        const res = await fetch(`${base}?${q}`, { headers: { 'User-Agent': 'flight-mode-puzzle-fetch/1.0' } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const j = await res.json();
        for (const { row } of j.rows) pool.push({ id: row.PuzzleId, fen: row.FEN, moves: row.Moves, rating: row.Rating, pop: row.Popularity, plays: row.NbPlays, themes: row.Themes || [] });
        console.log(`${lo}-${hi} page ${p}: ${j.rows.length} rows (total ${j.num_rows_total})`);
        break;
      } catch (e) { console.log('retry', lo, p, e.message); await sleep(2000 * (tries + 1)); }
    }
    await sleep(400);
  }
}
fs.writeFileSync(out, JSON.stringify(pool));
console.log('pool', pool.length);

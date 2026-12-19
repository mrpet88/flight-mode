// Builds data/dutch.json from tools/dutch.src.txt and checks every word against English Wiktionary
// (CC BY-SA; only used here to check facts, nothing from it is shipped).
//   Nouns: the de/het on the list must match a gender in a {{nl-noun}} line (n = het; m, f, c = de).
//   Every word: one of the English meanings must appear in a definition line of the Dutch section.
// Usage: node tools/build-dutch.mjs <cache dir>   Writes data/dutch.json and <cache dir>/report.txt.
import fs from 'fs';
import path from 'path';
const root = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const cache = path.resolve(process.argv[2] || 'dutch-cache');
fs.mkdirSync(cache, { recursive: true });

// ---- parse the list
const words = [];
let topic = '';
for (const raw of fs.readFileSync(path.join(root, 'tools/dutch.src.txt'), 'utf8').split(/\r?\n/)) {
  const line = raw.trim();
  if (!line || line.startsWith('# ')) continue;
  if (line.startsWith('## ')) { topic = line.slice(3); continue; }
  const m = line.match(/^(?:(de|het) )?(.+?) = (.+)$/);
  if (!m) throw new Error('Bad line: ' + line);
  const hint = (m[3].match(/\(([^)]*)\)\s*$/) || [])[1] || '';
  const en = m[3].replace(/\s*\([^)]*\)\s*$/, '').split(',').map(s => s.trim()).filter(Boolean);
  words.push({ a: m[1] || '', nl: m[2], en, h: hint, t: topic });
}

// ---- fetch Wiktionary pages (cached)
const UA = 'FlightModeWordCheck/1.0 (build script for an offline study app)';
const file = t => path.join(cache, encodeURIComponent(t) + '.txt');
const titles = [...new Set(words.map(w => w.nl))];
async function fetchAll(list) {
const todo = [...new Set(list)].filter(t => !fs.existsSync(file(t)));
for (let i = 0; i < todo.length; i += 50) {
  const batch = todo.slice(i, i + 50);
  const url = 'https://en.wiktionary.org/w/api.php?action=query&format=json&formatversion=2&prop=revisions&rvprop=content&rvslots=main&titles=' + encodeURIComponent(batch.join('|'));
  let r;
  for (let tries = 0; ; tries++) {
    r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } });
    if (r.status !== 429 || tries >= 5) break;
    const wait = (+r.headers.get('retry-after') || 20 * (tries + 1)) * 1000;
    console.log('rate limited, waiting', wait / 1000, 's');
    await new Promise(res => setTimeout(res, wait));
  }
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  const norm = Object.fromEntries((j.query.normalized || []).map(n => [n.to, n.from]));
  for (const p of j.query.pages) {
    const t = norm[p.title] || p.title;
    fs.writeFileSync(file(t), p.missing ? '' : p.revisions[0].slots.main.content);
  }
  await new Promise(r => setTimeout(r, 3000));
}
}
await fetchAll(titles);

// ---- check
const clean = s => s
  .replace(/\{\{(?:l|m|w|gloss|gl|q|qualifier|i|lb|lbl|label|sense|taxlink|vern|non-gloss|ng|n-g|ngd)\|(?:[a-z-]+\|)?([^{}]*?)\}\}/g, (_, x) => ' ' + x.split('|').join(' ') + ' ')
  .replace(/\{\{[^{}]*\}\}/g, ' ')
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
  .replace(/'''?/g, '').toLowerCase();
const dutchSection = txt => { const m = txt.match(/==Dutch==([\s\S]*?)(?=\n==[^=]|$)/); return m ? m[1] : ''; };
// Form-of entries (one, diminutive, inflection, alternative spelling) point at a lemma; its definitions count too.
const LEMMA = /\{\{(?:alt form of|alternative form of|alt sp|infl of|inflection of|diminutive of|past participle of)\|nl\|([^|}]+)(?:\|[^|}]*\|([^|}]+))?/g;
const read = t => fs.existsSync(file(t)) ? fs.readFileSync(file(t), 'utf8') : '';
const lemmas = w => [...dutchSection(read(w.nl)).matchAll(LEMMA)].map(m => m[1]);
await fetchAll(words.flatMap(lemmas));
const strip = s => s.toLowerCase().replace(/^to /, '').replace(/^(the|a|an) /, '').trim();

const report = [], ok = [];
for (const w of words) {
  const txt = fs.readFileSync(file(w.nl), 'utf8'), sec = dutchSection(txt);
  const issues = [];
  if (!txt) issues.push('no Wiktionary page');
  else if (!sec) issues.push('page has no Dutch section');
  else {
    // gender
    if (w.a) {
      const gs = [...sec.matchAll(/\{\{nl-noun\|([^|}]*)/g)].map(m => m[1].trim()).concat(/\{\{nl-noun-dim/.test(sec) ? ['n (diminutive)'] : []);
      const arts = new Set(gs.flatMap(g => g.split(/[\/,]/).map(x => x.trim()).map(x => x.startsWith('n') ? 'het' : /^(m|f|c)/.test(x) ? 'de' : '?')));
      if (!gs.length) issues.push('no noun gender listed');
      else if (!arts.has(w.a)) issues.push(`gender: list says "${w.a}", Wiktionary says ${[...arts].join('/')} (${gs.join('; ')})`);
    }
    // meaning
    const glosses = [...sec.matchAll(LEMMA)].map(m => m[2] || '').join(' ');
    const lemmaDefs = lemmas(w).map(t => dutchSection(read(t))).join('\n');
    const defs = (sec + '\n' + lemmaDefs).split('\n').filter(l => /^#\s/.test(l)).map(clean).join(' \n ') + ' ' + glosses.toLowerCase();
    const hit = w.en.find(e => { const x = strip(e).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return new RegExp(`(^|[^a-z])${x}([^a-z]|$)`).test(defs); });
    if (!hit) issues.push(`meaning: none of "${w.en.join(', ')}" found. Wiktionary: ${defs.replace(/\s+/g, ' ').slice(0, 160)}`);
  }
  const label = (w.a ? w.a + ' ' : '') + w.nl;
  if (issues.length) report.push(`${label} = ${w.en.join(', ')}\n    ${issues.join('\n    ')}`);
  else ok.push(label);
}
fs.writeFileSync(path.join(cache, 'report.txt'), report.join('\n') + '\n');
console.log(`${words.length} words, ${ok.length} confirmed, ${report.length} not confirmed`);
const byT = {}; words.forEach(w => byT[w.t] = (byT[w.t] || 0) + 1); console.log(byT);

// data/dutch.json rows: [dutch, article, [english...], hint, topic index]
const topics = [...new Set(words.map(w => w.t))];
const out = { topics, w: words.map(w => [w.nl, w.a, w.en, w.h, topics.indexOf(w.t)]) };
fs.writeFileSync(path.join(root, 'data/dutch.json'), JSON.stringify(out));

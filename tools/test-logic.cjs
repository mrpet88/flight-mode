// Unit tests for the shared stats store and the Dutch review logic. Run: node tools/test-logic.cjs
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const store = {};
const ctx = vm.createContext({
  localStorage: {
    getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }, get length() { return Object.keys(store).length; }
  },
  document: { getElementById: () => null }, console, Date, Math, JSON, Object, Array, String, Number, Promise
});
// Object.keys(localStorage) must list the stored keys, like a browser.
ctx.localStorage = new Proxy(ctx.localStorage, { ownKeys: () => Object.keys(store), getOwnPropertyDescriptor: (t, k) => k in store ? { enumerable: true, configurable: true, value: store[k] } : undefined });
const js = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const dutch = js('dutch.js');
vm.runInContext(js('core.js') + '\n' + dutch.slice(0, dutch.indexOf('const NL = ')) + '\nthis.T = { Stats, dayKey, dayDiff, nlNext, nlCheckNl, nlCheckEn, nlStreak, nlLev, NL_IV };', ctx);
const T = ctx.T;
let n = 0;
const test = (name, f) => { f(); n++; console.log('ok  ', name); };

test('migration brings old bests into the shared store', () => {
  store['fm.sdbest'] = JSON.stringify({ easy: 300 });
  store['fm.pbbest'] = '42'; store['fm.dgbest'] = '77'; store['fm.ws'] = JSON.stringify({ best: 9 });
  const d = T.Stats.load();
  assert.equal(d.g.sudoku.best.easy, 300); assert.equal(d.g.pace.best.score, 42);
  assert.equal(d.g.dodge.best.score, 77); assert.equal(d.g.words.best.streak, 9);
  assert.ok(store['fm.stats'] && store['fm.pbbest'], 'saved, old keys kept');
});
test('best respects lower-is-better', () => {
  assert.equal(T.Stats.best('sudoku', 'easy', 350, true), false);
  assert.equal(T.Stats.best('sudoku', 'easy', 250, true), true);
  assert.equal(T.Stats.best('pace', 'score', 40), false);
  assert.equal(T.Stats.best('pace', 'score', 50), true);
});
test('trend needs 6 sessions and compares last 5 with the 5 before', () => {
  assert.equal(T.Stats.trend([1, 2, 3, 4, 5]), 0);
  assert.equal(T.Stats.trend([1, 1, 1, 1, 1, 2, 2, 2, 2, 2]), 1);
  assert.equal(T.Stats.trend([2, 2, 2, 2, 2, 1, 1, 1, 1, 1]), -1);
  assert.equal(T.Stats.trend([2, 2, 2, 2, 2, 1, 1, 1, 1, 1], true), 1, 'lower is better');
  assert.equal(T.Stats.trend([100, 100, 100, 100, 100, 101, 101, 101, 101, 101]), 0, 'under 2% is flat');
});
test('sessions are capped at 300', () => {
  for (let i = 0; i < 320; i++) T.Stats.add('x', { s: i });
  assert.equal(T.Stats.sessions('x').length, 300); assert.equal(T.Stats.sessions('x')[0].s, 20);
});
test('backup round-trips', () => {
  const dump = T.Stats.dump(); store['fm.stats'] = '{}';
  T.Stats.restore(dump);
  assert.equal(T.Stats.getBest('pace', 'score'), 50);
  assert.throws(() => T.Stats.restore('{"app":"other","data":{}}'));
});
test('dayDiff counts calendar days across DST and month ends', () => {
  assert.equal(T.dayDiff('2026-03-28', '2026-03-30'), 2);
  assert.equal(T.dayDiff('2026-10-24', '2026-10-26'), 2);
  assert.equal(T.dayDiff('2026-12-31', '2027-01-01'), 1);
});
test('six levels, one interval each', () => {
  assert.deepEqual(Array.from(T.NL_IV), [0, 1, 3, 7, 16, 35]);
});
test('right answers climb one level and wait that level\'s interval', () => {
  const t = '2026-12-19';
  let s = [1, t];
  const seen = [];
  for (let i = 0; i < 6; i++) { s = T.nlNext(s, 'right', t); seen.push(s[0] + ':' + T.dayDiff(t, s[1])); }
  assert.deepEqual(seen, ['2:3', '3:7', '4:16', '5:35', '5:35', '5:35']);
});
test('a wrong answer drops two levels, never below 0, and returns tomorrow', () => {
  const t = '2026-12-19';
  assert.deepEqual(Array.from(T.nlNext([5, t], 'wrong', t)), [3, '2026-12-20']);
  assert.deepEqual(Array.from(T.nlNext([3, t], 'wrong', t)), [1, '2026-12-20']);
  assert.deepEqual(Array.from(T.nlNext([1, t], 'wrong', t)), [0, t], 'level 0 is due today');
  assert.deepEqual(Array.from(T.nlNext(null, 'wrong', t)), [0, t]);
});
test('almost keeps the level and returns tomorrow', () => {
  assert.deepEqual(Array.from(T.nlNext([4, '2026-12-19'], 'almost', '2026-12-19')), [4, '2026-12-20']);
});
test('Dutch answers: article, accents, case, typos', () => {
  const kaas = { nl: 'kaas', a: 'de' }, een = { nl: 'één', a: '' }, huis = { nl: 'huis', a: 'het' };
  assert.equal(T.nlCheckNl('de kaas', [kaas]).r, 'right');
  assert.equal(T.nlCheckNl('  De KAAS ', [kaas]).r, 'right');
  assert.equal(T.nlCheckNl('kaas', [kaas]).r, 'almost');
  assert.equal(T.nlCheckNl('het kaas', [kaas]).why, "It's de, not het.");
  assert.equal(T.nlCheckNl('de kaaz', [kaas]).r, 'almost');
  assert.equal(T.nlCheckNl('de melk', [kaas]).r, 'wrong');
  assert.equal(T.nlCheckNl('een', [een]).r, 'right', 'accents ignored');
  assert.equal(T.nlCheckNl('het huis', [kaas, huis]).c, huis, 'any accepted word');
  assert.equal(T.nlCheckNl('', [kaas]).r, 'wrong');
});
test('English answers: to, the, alternatives, typos', () => {
  assert.equal(T.nlCheckEn('to run', ['to run']).r, 'right');
  assert.equal(T.nlCheckEn('run', ['to run']).r, 'right');
  assert.equal(T.nlCheckEn('the bike', ['bicycle', 'bike']).r, 'right');
  assert.equal(T.nlCheckEn('bycicle', ['bicycle']).r, 'wrong', 'two edits is wrong');
  assert.equal(T.nlCheckEn('bicyle', ['bicycle']).r, 'almost');
  assert.equal(T.nlCheckEn('to wakl', ['to walk']).r, 'almost', 'swapped letters are one slip');
  assert.equal(T.nlCheckNl('de fiest', [{ nl: 'fiets', a: 'de' }]).r, 'almost');
  assert.equal(T.nlCheckEn('cat', ['car']).r, 'wrong', 'short words need to be exact');
});
test('streak: same day holds, next day grows, a gap resets', () => {
  let s = T.nlStreak(null, '2026-12-19'); assert.equal(s.n, 1);
  s = T.nlStreak(s, '2026-12-19'); assert.equal(s.n, 1);
  s = T.nlStreak(s, '2026-12-20'); assert.equal(s.n, 2);
  s = T.nlStreak(s, '2026-12-22'); assert.equal(s.n, 1);
});
test('chess rating moves the right way and has a floor', () => {
  const elo = (r, pr, win, n) => { const k = n < 20 ? 48 : 20, exp = 1 / (1 + Math.pow(10, (pr - r) / 400)); return Math.max(400, Math.round(r + k * ((win ? 1 : 0) - exp))); };
  const src = js('tactics.js');
  assert.ok(src.includes('const exp = 1 / (1 + Math.pow(10, (pz.r - r) / 400));') && src.includes('Math.max(400, Math.round(r + k * ((win ? 1 : 0) - exp)))'), 'formula in tactics.js matches this test');
  assert.equal(elo(1200, 1200, true, 0), 1224);
  assert.equal(elo(1200, 1200, false, 25), 1190);
  assert.ok(elo(1200, 1600, true, 30) - 1200 > 1200 - elo(1200, 800, false, 30) - 1, 'beating a harder puzzle gains more');
  assert.equal(elo(410, 410, false, 0), 400, "floor at 400");
});
console.log(`\n${n} tests passed`);

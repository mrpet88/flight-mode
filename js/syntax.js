/* ---------- SYNTAX CHEAT SHEET ---------- */
// Plain syntax reference for the code challenges. Examples use neutral data and never solve a challenge.
const SYN = [
  ['Basics', [
    ['Variables', 'Use const unless the value changes; then let.', 'const name = \'Ada\';\nlet count = 0;\ncount = count + 1;   // or count++ / count += 1'],
    ['Types', 'typeof tells you what a value is.', 'typeof 42        // \'number\'\ntypeof \'hi\'      // \'string\'\ntypeof true      // \'boolean\'\ntypeof [1, 2]    // \'object\' (use Array.isArray)\ntypeof undefined // \'undefined\''],
    ['Template strings', 'Backticks let you put values inside text.', 'const city = \'Oslo\', n = 3;\nconst msg = `${n} days in ${city}`;  // \'3 days in Oslo\''],
    ['Comments', '', '// one line\n/* several\n   lines */']
  ]],
  ['Comparing and logic', [
    ['Equality', 'Always use === and !==. They don\'t convert types.', '5 === 5      // true\n5 === \'5\'    // false\n5 !== 6      // true'],
    ['Order', '', 'a < b   a <= b   a > b   a >= b'],
    ['And, or, not', '', 'if (age >= 18 && hasTicket) { }\nif (isSunday || isHoliday) { }\nif (!done) { }'],
    ['Falsy values', 'These count as false in an if: 0, \'\', null, undefined, NaN, false. Everything else is true, including [] and {}.', 'if (list.length) { /* not empty */ }'],
    ['Ternary', 'A short if/else that gives back a value.', 'const label = score >= 50 ? \'pass\' : \'fail\';'],
    ['Default when missing', '?? uses the right side only when the left is null or undefined.', 'const size = options.size ?? 10;']
  ]],
  ['Conditions', [
    ['if / else if / else', '', 'if (temp > 25) {\n  wear = \'shorts\';\n} else if (temp > 10) {\n  wear = \'jacket\';\n} else {\n  wear = \'coat\';\n}'],
    ['switch', 'Don\'t forget break, or it falls through to the next case.', 'switch (day) {\n  case \'sat\':\n  case \'sun\':\n    type = \'weekend\';\n    break;\n  default:\n    type = \'weekday\';\n}']
  ]],
  ['Loops', [
    ['Counting loop', 'Start, keep going while true, step.', 'for (let i = 0; i < 5; i++) {\n  console.log(i);   // 0 1 2 3 4\n}'],
    ['Over an array or string', 'for...of gives the values.', 'for (const fruit of [\'fig\', \'kiwi\']) {\n  console.log(fruit);\n}\nfor (const ch of \'hey\') {\n  console.log(ch);  // h e y\n}'],
    ['Index and value', '', 'const xs = [\'a\', \'b\'];\nfor (let i = 0; i < xs.length; i++) {\n  console.log(i, xs[i]);\n}'],
    ['Backwards, or in steps', '', 'for (let i = 10; i >= 0; i--) { }\nfor (let i = 0; i < 100; i += 10) { }'],
    ['Over an object', 'for...in gives the keys.', 'const ages = { tom: 30, ann: 25 };\nfor (const key in ages) {\n  console.log(key, ages[key]);\n}'],
    ['while', 'Runs while the condition is true. Make sure something changes, or it never stops.', 'let n = 3;\nwhile (n > 0) {\n  n--;\n}'],
    ['break and continue', 'break leaves the loop, continue skips to the next round.', 'for (const x of nums) {\n  if (x < 0) continue;\n  if (x > 99) break;\n}'],
    ['Loop inside a loop', '', 'for (let r = 0; r < 3; r++) {\n  for (let c = 0; c < 3; c++) {\n    console.log(r, c);\n  }\n}']
  ]],
  ['Functions', [
    ['Declaration', '', 'function area(w, h) {\n  return w * h;\n}\narea(3, 4);  // 12'],
    ['Arrow function', 'Short form. With one expression you can drop the braces and return.', 'const double = x => x * 2;\nconst add = (a, b) => a + b;\nconst greet = name => {\n  const t = \'Hi \' + name;\n  return t;\n};'],
    ['Default parameters', '', 'function pad(text, width = 10) { }'],
    ['Any number of arguments', '', 'function total(...nums) {\n  // nums is an array\n}\ntotal(1, 2, 3);'],
    ['Returning two things', 'Return an array or an object.', 'function minMax() {\n  return [1, 9];\n}\nconst [lo, hi] = minMax();'],
    ['Recursion shape', 'A function that calls itself needs a stopping case first.', 'function countdown(n) {\n  if (n === 0) return;   // stop\n  console.log(n);\n  countdown(n - 1);      // smaller step\n}'],
    ['Early return', 'Leave as soon as you know the answer.', 'function hasNegative(xs) {\n  for (const x of xs) {\n    if (x < 0) return true;\n  }\n  return false;\n}']
  ]],
  ['Numbers and Math', [
    ['Operators', '% is the remainder. ** is power.', '7 + 2   // 9\n7 - 2   // 5\n7 * 2   // 14\n7 / 2   // 3.5\n7 % 2   // 1\n2 ** 3  // 8'],
    ['Whole-number division', '', 'Math.floor(7 / 2)  // 3\nMath.trunc(-7 / 2) // -3'],
    ['Rounding', '', 'Math.round(2.5)  // 3\nMath.ceil(2.1)   // 3\nMath.floor(2.9)  // 2\n(3.14159).toFixed(2)  // \'3.14\' (a string)'],
    ['Math helpers', '', 'Math.abs(-4)        // 4\nMath.max(3, 8, 1)   // 8\nMath.min(...arr)    // smallest in an array\nMath.sqrt(16)       // 4\nMath.random()       // 0 up to 1'],
    ['Text to number', '', 'Number(\'42\')       // 42\nparseInt(\'42px\')   // 42\nNumber(\'abc\')      // NaN\nNumber.isNaN(x)'],
    ['Number to text', '', 'String(42)    // \'42\'\n(42).toString()'],
    ['Even or odd', '', 'n % 2 === 0   // even']
  ]],
  ['Strings', [
    ['Length and characters', 'Strings can\'t be changed in place; methods return new strings.', 'const s = \'plane\';\ns.length    // 5\ns[0]        // \'p\'\ns.at(-1)    // \'e\' (last)'],
    ['Pieces', 'slice(start, end): end is not included.', '\'airport\'.slice(0, 3)  // \'air\'\n\'airport\'.slice(3)     // \'port\'\n\'airport\'.slice(-4)    // \'port\''],
    ['Search', '', '\'runway\'.includes(\'way\')    // true\n\'runway\'.indexOf(\'n\')       // 2  (-1 if missing)\n\'runway\'.startsWith(\'run\')  // true\n\'runway\'.endsWith(\'y\')      // true'],
    ['Case and spaces', '', '\'Hi\'.toUpperCase()   // \'HI\'\n\'Hi\'.toLowerCase()   // \'hi\'\n\'  hi  \'.trim()      // \'hi\''],
    ['Split and join', 'split turns a string into an array; join turns an array into a string.', '\'a,b,c\'.split(\',\')   // [\'a\', \'b\', \'c\']\n\'one two\'.split(\' \')  // [\'one\', \'two\']\n\'abc\'.split(\'\')       // [\'a\', \'b\', \'c\']\n[\'x\', \'y\'].join(\'-\')   // \'x-y\''],
    ['Replace', 'A regex with /g replaces every match.', '\'a-b-c\'.replace(\'-\', \'+\')    // \'a+b-c\'\n\'a-b-c\'.replaceAll(\'-\', \'+\') // \'a+b+c\'\n\'a1b2\'.replace(/[0-9]/g, \'\')  // \'ab\''],
    ['Padding and repeating', '', '\'7\'.padStart(3, \'0\')  // \'007\'\n\'ab\'.repeat(3)         // \'ababab\''],
    ['Character codes', '', '\'A\'.charCodeAt(0)         // 65\nString.fromCharCode(66)   // \'B\''],
    ['Building a string', '', 'let out = \'\';\nfor (const ch of \'abc\') {\n  out += ch + \'.\';\n}\n// \'a.b.c.\''],
    ['Regex basics', '[abc] any of, [^abc] none of, \\d digit, \\s space, + one or more, i ignore case.', '/^[a-z]+$/.test(\'hello\')   // true\n/\\d/.test(\'no digits\')     // false']
  ]],
  ['Arrays', [
    ['Create and read', '', 'const xs = [10, 20, 30];\nxs.length    // 3\nxs[0]        // 10\nxs.at(-1)    // 30\nconst empty = [];'],
    ['Add and remove', 'These change the array itself.', 'xs.push(40)      // add to end\nxs.pop()         // remove from end\nxs.unshift(5)    // add to start\nxs.shift()       // remove from start'],
    ['slice vs splice', 'slice copies part, splice changes the original.', '[1, 2, 3, 4].slice(1, 3)   // [2, 3]\nconst a = [1, 2, 3, 4];\na.splice(1, 2);             // removes 2 items at index 1\n// a is now [1, 4]'],
    ['Find things', '', '[4, 8, 9].indexOf(8)          // 1\n[4, 8, 9].includes(9)         // true\n[4, 8, 9].find(x => x > 5)    // 8\n[4, 8, 9].findIndex(x => x > 5) // 1\n[4, 8, 9].some(x => x > 8)    // true\n[4, 8, 9].every(x => x > 1)   // true'],
    ['map', 'Makes a new array by changing each item.', '[1, 2, 3].map(x => x * 10)   // [10, 20, 30]\n[\'a\', \'b\'].map((x, i) => x + i) // [\'a0\', \'b1\']'],
    ['filter', 'Keeps the items where the function returns true.', '[3, 8, 12].filter(x => x > 5)  // [8, 12]'],
    ['reduce', 'Folds the array into one value. The second argument is the starting value.', '[1, 2, 3].reduce((acc, x) => acc * x, 1)  // 6\n[\'a\', \'b\'].reduce((acc, x) => acc + x, \'\') // \'ab\''],
    ['forEach', 'Runs a function for each item; returns nothing.', '[\'x\', \'y\'].forEach((item, i) => console.log(i, item));'],
    ['Sorting', 'sort changes the array. Without a compare function it sorts as text, so numbers need one.', '[10, 9, 1].sort()                 // [1, 10, 9]  (text order!)\n[10, 9, 1].sort((a, b) => a - b)  // [1, 9, 10]\n[10, 9, 1].sort((a, b) => b - a)  // [10, 9, 1]\n[\'pear\', \'fig\'].sort()           // [\'fig\', \'pear\']\npeople.sort((a, b) => a.age - b.age)'],
    ['Reverse', 'Changes the array itself.', '[1, 2, 3].reverse()   // [3, 2, 1]'],
    ['Combine and copy', '', '[1, 2].concat([3])    // [1, 2, 3]\n[...a, ...b]          // a and b joined\nconst copy = [...xs]; // shallow copy'],
    ['Make arrays', '', 'new Array(3).fill(0)          // [0, 0, 0]\nArray.from({ length: 3 }, (_, i) => i) // [0, 1, 2]\nArray.from(\'hey\')             // [\'h\', \'e\', \'y\']'],
    ['Nested arrays', 'A grid is an array of rows.', 'const grid = [[1, 2], [3, 4]];\ngrid[1][0]        // 3  (row 1, column 0)\ngrid.length       // rows\ngrid[0].length    // columns'],
    ['Is it an array?', '', 'Array.isArray([1])   // true\nArray.isArray(\'1\')  // false']
  ]],
  ['Objects', [
    ['Create and read', '', 'const plane = { model: \'A320\', seats: 180 };\nplane.model        // \'A320\'\nplane[\'seats\']     // 180\nconst key = \'model\';\nplane[key]         // \'A320\''],
    ['Add, change, delete', '', 'plane.range = 6100;\nplane.seats = 186;\ndelete plane.range;'],
    ['Keys, values, entries', '', 'Object.keys(plane)     // [\'model\', \'seats\']\nObject.values(plane)   // [\'A320\', 186]\nObject.entries(plane)  // [[\'model\', \'A320\'], [\'seats\', 186]]'],
    ['Does it have a key?', '', '\'model\' in plane            // true\nplane.wings === undefined   // true when missing'],
    ['Loop over entries', '', 'for (const [k, v] of Object.entries(plane)) {\n  console.log(k, v);\n}'],
    ['Copy and merge', '', 'const copy = { ...plane };\nconst more = { ...plane, color: \'white\' };']
  ]],
  ['Map and Set', [
    ['Map', 'Like an object, but keys can be any type and it keeps insertion order.', 'const m = new Map();\nm.set(\'a\', 1);\nm.get(\'a\')      // 1\nm.has(\'b\')      // false\nm.size          // 1\nm.delete(\'a\');'],
    ['Loop over a Map', '', 'for (const [key, value] of m) {\n  console.log(key, value);\n}'],
    ['Set', 'Holds each value at most once.', 'const s = new Set([1, 2, 2, 3]);\ns.size       // 3\ns.has(2)     // true\ns.add(4);\ns.delete(1);'],
    ['Set to array', '', 'Array.from(s)']
  ]],
  ['Destructuring and spread', [
    ['From arrays', '', 'const [first, second] = [\'a\', \'b\', \'c\'];\nconst [head, ...rest] = [1, 2, 3];  // rest = [2, 3]'],
    ['From objects', '', 'const { model, seats } = plane;'],
    ['Swap two variables', '', 'let x = 1, y = 2;\n[x, y] = [y, x];   // x = 2, y = 1'],
    ['Spread into a call', '', 'Math.max(...[4, 9, 2])   // 9']
  ]],
  ['Debugging', [
    ['Print values', 'Output shows under Console after Run tests.', 'console.log(\'value is\', x);\nconsole.log({ x, y });   // shows names too'],
    ['Common errors', '', 'TypeError: Cannot read properties of undefined\n  → something you used is undefined (check indexes and names)\nReferenceError: x is not defined\n  → typo, or declared in another block\nSyntaxError: Unexpected token\n  → missing ) } or ,'],
    ['Stopped after 3 seconds', 'A loop never ends, or recursion is too slow. Check the condition changes every round.', '']
  ]],
  ['Gotchas', [
    ['Off by one', 'Indexes go from 0 to length - 1.', 'for (let i = 0; i < xs.length; i++)   // right\nfor (let i = 0; i <= xs.length; i++)  // one too far'],
    ['Decimals are approximate', '', '0.1 + 0.2 === 0.3                     // false\nMath.abs(0.1 + 0.2 - 0.3) < 1e-9      // true'],
    ['Comparing arrays', '=== checks whether it\'s the same array, not the same contents.', '[1, 2] === [1, 2]          // false\n[1, 2].join() === \'1,2\'    // true'],
    ['Changing vs copying', 'sort, reverse, splice, push and pop change the original array. map, filter, slice and concat return a new one.', ''],
    ['NaN', 'NaN is not equal to anything, even itself.', 'NaN === NaN        // false\nNumber.isNaN(NaN)  // true']
  ]]
];

let synTimer = 0;
function synRender(q) {
  q = (q || '').trim().toLowerCase();
  const html = SYN.map(([sec, items], si) => {
    const hit = items.filter(([t, n, c]) => !q || (sec + ' ' + t + ' ' + n + ' ' + c).toLowerCase().includes(q));
    if (!hit.length) return '';
    return `<section class="syn-sec" id="syn-${si}"><h3>${esc(sec)}</h3>` + hit.map(([t, n, c]) =>
      `<div class="syn-it"><b>${esc(t)}</b>${n ? `<p>${esc(n)}</p>` : ''}${c ? `<pre>${esc(c)}</pre>` : ''}</div>`).join('') + '</section>';
  }).join('');
  $('syn-list').innerHTML = html || '<p class="note">Nothing matches. Try a shorter word.</p>';
}
function synShow() {
  $('syn').hidden = false; document.body.style.overflow = 'hidden';
  $('syn').scrollTop = 0;
}
function synHide() { $('syn').hidden = true; document.body.style.overflow = ''; }
$('syn-nav').innerHTML = SYN.map(([sec], i) => `<a href="#" data-i="${i}">${esc(sec)}</a>`).join('');
$('syn-nav').addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return;
  e.preventDefault();
  if ($('syn-q').value) { $('syn-q').value = ''; synRender(''); }
  const t = $('syn-' + a.dataset.i); if (t) t.scrollIntoView({ block: 'start' });
});
$('syn-q').addEventListener('input', e => { clearTimeout(synTimer); synTimer = setTimeout(() => synRender(e.target.value), 120); });
$('syn-x').onclick = synHide;
$('cl-syn').onclick = synShow;
$('ce-synb').onclick = synShow;
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('syn').hidden) { e.stopImmediatePropagation(); synHide(); } }, true);
addEventListener('hashchange', synHide);
synRender('');

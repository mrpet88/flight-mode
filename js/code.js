/* ---------- CODE CHALLENGES ---------- */
// tests: [[args...], expected]. Expected values are compared deeply.
const CH = [
  { id: 'sum', lv: 1, t: 'Sum it up', fn: 'sum', d: 'Return the sum of all the numbers in <code>nums</code>. An empty array sums to 0.',
    tests: [[[[1, 2, 3]], 6], [[[]], 0], [[[-1, 5, 10]], 14]],
    h: 'Start a total at 0 and add each number in a <code>for...of</code> loop. Or try <code>reduce</code>.',
    sol: 'function sum(nums) {\n  return nums.reduce((a, b) => a + b, 0);\n}' },
  { id: 'reverse', lv: 1, t: 'Backwards', fn: 'reverse', d: 'Return the string <code>s</code> reversed.',
    tests: [[['hello'], 'olleh'], [[''], ''], [['Flight'], 'thgilF']],
    h: 'Turn it into an array with <code>split(\'\')</code>, reverse it, and <code>join</code> it back.',
    sol: 'function reverse(s) {\n  return s.split(\'\').reverse().join(\'\');\n}' },
  { id: 'formatTime', lv: 1, t: 'Stopwatch display', fn: 'formatTime', d: 'Turn a number of seconds into <code>m:ss</code>. Seconds always have two digits, and minutes can go past 59.',
    tests: [[[125], '2:05'], [[60], '1:00'], [[5], '0:05'], [[3725], '62:05']],
    h: 'Minutes are <code>Math.floor(sec / 60)</code>, seconds are <code>sec % 60</code>. <code>String(x).padStart(2, \'0\')</code> adds the leading zero.',
    sol: 'function formatTime(sec) {\n  const m = Math.floor(sec / 60);\n  const s = sec % 60;\n  return m + \':\' + String(s).padStart(2, \'0\');\n}' },
  { id: 'countVowels', lv: 1, t: 'Count the vowels', fn: 'countVowels', d: 'Return how many vowels (a, e, i, o, u) are in <code>s</code>, upper or lower case.',
    tests: [[['flight mode'], 3], [['AEIOU'], 5], [['rhythm'], 0]],
    h: 'Lower-case the string, then check each letter with <code>\'aeiou\'.includes(ch)</code>.',
    sol: 'function countVowels(s) {\n  let n = 0;\n  for (const ch of s.toLowerCase()) {\n    if (\'aeiou\'.includes(ch)) n++;\n  }\n  return n;\n}' },
  { id: 'factorial', lv: 1, t: 'Factorial', fn: 'factorial', d: 'Return <code>n!</code>, which is 1 × 2 × … × n. The factorial of 0 is 1.',
    tests: [[[5], 120], [[0], 1], [[10], 3628800]],
    h: 'Start with 1 and multiply by every number from 2 up to n.',
    sol: 'function factorial(n) {\n  let r = 1;\n  for (let i = 2; i <= n; i++) r *= i;\n  return r;\n}' },
  { id: 'evens', lv: 1, t: 'Only the evens', fn: 'evens', d: 'Return a new array with only the even numbers from <code>nums</code>, in the same order.',
    tests: [[[[1, 2, 3, 4, 5, 6]], [2, 4, 6]], [[[]], []], [[[7, 9]], []]],
    h: 'A number is even when <code>n % 2 === 0</code>. Look up <code>filter</code>.',
    sol: 'function evens(nums) {\n  return nums.filter(n => n % 2 === 0);\n}' },
  { id: 'maxOf', lv: 1, t: 'Biggest number', fn: 'maxOf', d: 'Return the largest number in a non-empty array. Try it without <code>Math.max</code>.',
    tests: [[[[3, 7, 2]], 7], [[[-5, -2, -9]], -2], [[[42]], 42]],
    h: 'Start with the first item as your best, then loop and replace it whenever you find a bigger one. Don\'t start at 0: think about negative numbers.',
    sol: 'function maxOf(nums) {\n  let best = nums[0];\n  for (const n of nums) if (n > best) best = n;\n  return best;\n}' },
  { id: 'toF', lv: 1, t: 'Celsius to Fahrenheit', fn: 'toF', d: 'Convert a temperature in Celsius to Fahrenheit: multiply by 9/5, then add 32.',
    tests: [[[0], 32], [[100], 212], [[-40], -40], [[25], 77]],
    h: 'It\'s one line: <code>c * 9 / 5 + 32</code>.',
    sol: 'function toF(c) {\n  return c * 9 / 5 + 32;\n}' },
  { id: 'titleCase', lv: 1, t: 'Title case', fn: 'titleCase', d: 'Capitalise the first letter of each word and lower-case the rest. Words are separated by single spaces.',
    tests: [[['the quick fox'], 'The Quick Fox'], [['a'], 'A'], [['hello WORLD'], 'Hello World']],
    h: '<code>split(\' \')</code>, change each word with <code>map</code>, then <code>join(\' \')</code>.',
    sol: 'function titleCase(s) {\n  return s.split(\' \')\n    .map(w => w[0].toUpperCase() + w.slice(1).toLowerCase())\n    .join(\' \');\n}' },
  { id: 'countChar', lv: 1, t: 'Letter counter', fn: 'countChar', d: 'Return how many times the character <code>ch</code> appears in <code>s</code>. Case matters.',
    tests: [[['banana', 'a'], 3], [['hello', 'z'], 0], [['Mississippi', 's'], 4]],
    h: 'Loop over the string and add 1 each time a character equals <code>ch</code>.',
    sol: 'function countChar(s, ch) {\n  let n = 0;\n  for (const c of s) if (c === ch) n++;\n  return n;\n}' },
  { id: 'isPalindrome', lv: 1, t: 'Palindrome', fn: 'isPalindrome', d: 'Return <code>true</code> if <code>s</code> reads the same backwards. Ignore case and anything that isn\'t a letter or digit.',
    tests: [[['racecar'], true], [['Racecar'], true], [['A man, a plan, a canal: Panama'], true], [['hello'], false]],
    h: 'Clean it first: <code>s.toLowerCase().replace(/[^a-z0-9]/g, \'\')</code>. Then compare it with its reverse.',
    sol: 'function isPalindrome(s) {\n  const t = s.toLowerCase().replace(/[^a-z0-9]/g, \'\');\n  return t === t.split(\'\').reverse().join(\'\');\n}' },
  { id: 'fizzBuzz', lv: 1, t: 'FizzBuzz', fn: 'fizzBuzz', d: 'Return an array of strings for 1 to <code>n</code>. Multiples of 3 become <code>"Fizz"</code>, multiples of 5 become <code>"Buzz"</code>, multiples of both become <code>"FizzBuzz"</code>, and every other number is the number as a string.',
    tests: [[[5], ['1', '2', 'Fizz', '4', 'Buzz']], [[1], ['1']], [[15], ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz']]],
    h: 'Check for 15 (both) first, otherwise 15 would be caught by the 3 rule.',
    sol: 'function fizzBuzz(n) {\n  const out = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) out.push(\'FizzBuzz\');\n    else if (i % 3 === 0) out.push(\'Fizz\');\n    else if (i % 5 === 0) out.push(\'Buzz\');\n    else out.push(String(i));\n  }\n  return out;\n}' },

  { id: 'twoSum', lv: 2, t: 'Two sum', fn: 'twoSum', d: 'Find the two different positions in <code>nums</code> whose values add up to <code>target</code>. Return them as <code>[i, j]</code> with <code>i &lt; j</code>. There is always exactly one answer.',
    tests: [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]]],
    h: 'Two nested loops work. For a faster version, use a <code>Map</code> from value to index and look for <code>target - n</code>.',
    sol: 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let j = 0; j < nums.length; j++) {\n    const need = target - nums[j];\n    if (seen.has(need)) return [seen.get(need), j];\n    seen.set(nums[j], j);\n  }\n}' },
  { id: 'isAnagram', lv: 2, t: 'Anagrams', fn: 'isAnagram', d: 'Return <code>true</code> if <code>a</code> and <code>b</code> use exactly the same letters. Ignore spaces and case.',
    tests: [[['listen', 'silent'], true], [['rat', 'car'], false], [['Dormitory', 'dirty room'], true], [['aab', 'abb'], false]],
    h: 'Normalise each string: lower-case it, remove spaces, sort the letters. Then compare.',
    sol: 'function isAnagram(a, b) {\n  const norm = s => s.toLowerCase().replace(/ /g, \'\').split(\'\').sort().join(\'\');\n  return norm(a) === norm(b);\n}' },
  { id: 'flatten', lv: 2, t: 'Flatten', fn: 'flatten', d: 'Flatten arrays nested to any depth into one flat array. Try it without <code>arr.flat()</code>.',
    tests: [[[[1, [2, [3, [4]]], 5]], [1, 2, 3, 4, 5]], [[[]], []], [[[[1], [2, []]]], [1, 2]]],
    h: 'Recursion: for each item, if <code>Array.isArray(item)</code>, flatten it and add its items, otherwise add the item.',
    sol: 'function flatten(arr) {\n  const out = [];\n  for (const x of arr) {\n    if (Array.isArray(x)) out.push(...flatten(x));\n    else out.push(x);\n  }\n  return out;\n}' },
  { id: 'chunk', lv: 2, t: 'Chunks', fn: 'chunk', d: 'Split <code>arr</code> into groups of <code>size</code>. The last group may be smaller.',
    tests: [[[[1, 2, 3, 4, 5], 2], [[1, 2], [3, 4], [5]]], [[[], 3], []], [[[1, 2, 3], 3], [[1, 2, 3]]]],
    h: 'Loop with <code>i += size</code> and push <code>arr.slice(i, i + size)</code>.',
    sol: 'function chunk(arr, size) {\n  const out = [];\n  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));\n  return out;\n}' },
  { id: 'unique', lv: 2, t: 'No duplicates', fn: 'unique', d: 'Remove duplicates from <code>arr</code>, keeping the first appearance of each value in order.',
    tests: [[[[1, 2, 2, 3, 1]], [1, 2, 3]], [[['a', 'b', 'a', 'c']], ['a', 'b', 'c']], [[[]], []]],
    h: 'A <code>Set</code> only keeps one copy of each value, and it remembers insertion order.',
    sol: 'function unique(arr) {\n  return [...new Set(arr)];\n}' },
  { id: 'charCount', lv: 2, t: 'Letter map', fn: 'charCount', d: 'Return an object that maps each character in <code>s</code> to how many times it appears.',
    tests: [[['hello'], { h: 1, e: 1, l: 2, o: 1 }], [[''], {}], [['aaa'], { a: 3 }]],
    h: 'Start with <code>{}</code>. For each character: <code>counts[ch] = (counts[ch] || 0) + 1</code>.',
    sol: 'function charCount(s) {\n  const counts = {};\n  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;\n  return counts;\n}' },
  { id: 'fib', lv: 2, t: 'Fibonacci', fn: 'fib', d: 'Return the n-th Fibonacci number, where <code>fib(0) = 0</code>, <code>fib(1) = 1</code>, and each next one is the sum of the two before. It has to handle <code>fib(50)</code> fast.',
    tests: [[[0], 0], [[1], 1], [[10], 55], [[50], 12586269025]],
    h: 'Plain recursion is far too slow for 50. Keep two variables and walk forward n times.',
    sol: 'function fib(n) {\n  let a = 0, b = 1;\n  for (let i = 0; i < n; i++) [a, b] = [b, a + b];\n  return a;\n}' },
  { id: 'romanToInt', lv: 2, t: 'Roman numerals', fn: 'romanToInt', d: 'Convert a Roman numeral to a number. I=1, V=5, X=10, L=50, C=100, D=500, M=1000. A smaller value before a bigger one is subtracted, so IV is 4.',
    tests: [[['III'], 3], [['IX'], 9], [['LVIII'], 58], [['MCMXCIV'], 1994]],
    h: 'Go left to right. If the current value is smaller than the next one, subtract it, otherwise add it.',
    sol: 'function romanToInt(s) {\n  const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };\n  let total = 0;\n  for (let i = 0; i < s.length; i++) {\n    const cur = v[s[i]], next = v[s[i + 1]] || 0;\n    total += cur < next ? -cur : cur;\n  }\n  return total;\n}' },
  { id: 'validBrackets', lv: 2, t: 'Balanced brackets', fn: 'validBrackets', d: 'Return <code>true</code> if every <code>( [ {</code> in <code>s</code> is closed by the matching bracket, in the right order.',
    tests: [[['()[]{}'], true], [['(]'], false], [['([{}])'], true], [['(('], false], [[''], true]],
    h: 'Use an array as a stack. Push the opening brackets. For a closing bracket, pop and check that it matches.',
    sol: 'function validBrackets(s) {\n  const pair = { \')\': \'(\', \']\': \'[\', \'}\': \'{\' };\n  const stack = [];\n  for (const ch of s) {\n    if (\'([{\'.includes(ch)) stack.push(ch);\n    else if (stack.pop() !== pair[ch]) return false;\n  }\n  return stack.length === 0;\n}' },
  { id: 'mostFrequent', lv: 2, t: 'Most common', fn: 'mostFrequent', d: 'Return the value that appears most often in <code>arr</code>. There is always a single winner.',
    tests: [[[['a', 'b', 'a']], 'a'], [[[3, 1, 3, 2, 1, 3]], 3], [[['x']], 'x']],
    h: 'Count with a <code>Map</code> (it keeps numbers as numbers), then find the entry with the highest count.',
    sol: 'function mostFrequent(arr) {\n  const m = new Map();\n  let best = arr[0];\n  for (const x of arr) {\n    m.set(x, (m.get(x) || 0) + 1);\n    if (m.get(x) > m.get(best)) best = x;\n  }\n  return best;\n}' },
  { id: 'compress', lv: 2, t: 'Run-length', fn: 'compress', d: 'Compress runs of repeated characters: <code>"aaab"</code> becomes <code>"a3b1"</code>.',
    tests: [[['aaabccdddd'], 'a3b1c2d4'], [[''], ''], [['a'], 'a1'], [['abc'], 'a1b1c1']],
    h: 'Walk through the string and count while the next character is the same. When it changes, write the character and its count.',
    sol: 'function compress(s) {\n  let out = \'\';\n  for (let i = 0; i < s.length; ) {\n    let j = i;\n    while (s[j] === s[i]) j++;\n    out += s[i] + (j - i);\n    i = j;\n  }\n  return out;\n}' },
  { id: 'toCamel', lv: 2, t: 'camelCase', fn: 'toCamel', d: 'Turn space-separated words into camelCase. The first word is all lower case, and every later word starts with a capital followed by lower case.',
    tests: [[['make it work'], 'makeItWork'], [['Flight mode'], 'flightMode'], [['hello'], 'hello']],
    h: 'Split on spaces. Use <code>map((w, i) => ...)</code>: when <code>i === 0</code>, lower-case the word, otherwise capitalise it.',
    sol: 'function toCamel(s) {\n  return s.split(\' \').map((w, i) => {\n    w = w.toLowerCase();\n    return i === 0 ? w : w[0].toUpperCase() + w.slice(1);\n  }).join(\'\');\n}' },

  { id: 'longestUnique', lv: 3, t: 'Longest unique run', fn: 'longestUnique', d: 'Return the length of the longest stretch of <code>s</code> with no repeated characters.',
    tests: [[['abcabcbb'], 3], [['bbbbb'], 1], [['pwwkew'], 3], [[''], 0]],
    h: 'Sliding window: remember the last index of each character. When you see a repeat inside the window, move the window\'s start past it.',
    sol: 'function longestUnique(s) {\n  const last = new Map();\n  let start = 0, best = 0;\n  for (let i = 0; i < s.length; i++) {\n    if (last.has(s[i]) && last.get(s[i]) >= start) start = last.get(s[i]) + 1;\n    last.set(s[i], i);\n    best = Math.max(best, i - start + 1);\n  }\n  return best;\n}' },
  { id: 'mergeIntervals', lv: 3, t: 'Merge intervals', fn: 'mergeIntervals', d: 'Merge overlapping <code>[start, end]</code> intervals and return them sorted by start. Intervals that touch, like [1,4] and [4,5], count as overlapping.',
    tests: [[[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[1, 6], [8, 10], [15, 18]]], [[[[1, 4], [4, 5]]], [[1, 5]]], [[[[5, 6], [1, 2]]], [[1, 2], [5, 6]]], [[[]], []]],
    h: 'Sort by start. Then for each interval, either stretch the last merged one or start a new one.',
    sol: 'function mergeIntervals(list) {\n  const s = list.map(x => x.slice()).sort((a, b) => a[0] - b[0]);\n  const out = [];\n  for (const [a, b] of s) {\n    const last = out[out.length - 1];\n    if (last && a <= last[1]) last[1] = Math.max(last[1], b);\n    else out.push([a, b]);\n  }\n  return out;\n}' },
  { id: 'primesUpTo', lv: 3, t: 'Prime sieve', fn: 'primesUpTo', d: 'Return all prime numbers from 2 to <code>n</code>, in order.',
    tests: [[[20], [2, 3, 5, 7, 11, 13, 17, 19]], [[1], []], [[2], [2]], [[30], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]]],
    h: 'Sieve of Eratosthenes: mark every multiple of each prime as not prime, starting from its square.',
    sol: 'function primesUpTo(n) {\n  const comp = new Array(n + 1).fill(false), out = [];\n  for (let i = 2; i <= n; i++) {\n    if (comp[i]) continue;\n    out.push(i);\n    for (let j = i * i; j <= n; j += i) comp[j] = true;\n  }\n  return out;\n}' },
  { id: 'binarySearch', lv: 3, t: 'Binary search', fn: 'binarySearch', d: 'Return the index of <code>target</code> in the sorted array <code>arr</code>, or -1 if it isn\'t there. Aim for O(log n), not a linear scan.',
    tests: [[[[1, 3, 5, 7, 9], 7], 3], [[[1, 3, 5], 4], -1], [[[], 1], -1], [[[2, 4, 6, 8, 10, 12], 2], 0]],
    h: 'Keep <code>lo</code> and <code>hi</code>. Check the middle item, then throw away the half that can\'t contain the target.',
    sol: 'function binarySearch(arr, target) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}' },
  { id: 'permutations', lv: 3, t: 'Permutations', fn: 'permutations', d: 'Return every ordering of the letters in <code>s</code> (all letters are different), sorted alphabetically.',
    tests: [[['abc'], ['abc', 'acb', 'bac', 'bca', 'cab', 'cba']], [['a'], ['a']], [['ab'], ['ab', 'ba']]],
    h: 'Recursion: for each letter, put it first and add every permutation of the remaining letters. Then <code>sort()</code>.',
    sol: 'function permutations(s) {\n  if (s.length <= 1) return [s];\n  const out = [];\n  for (let i = 0; i < s.length; i++) {\n    for (const p of permutations(s.slice(0, i) + s.slice(i + 1))) out.push(s[i] + p);\n  }\n  return out.sort();\n}' },
  { id: 'spiral', lv: 3, t: 'Spiral', fn: 'spiral', d: 'Return the items of a grid (an array of rows) in clockwise spiral order, starting at the top left.',
    tests: [[[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [1, 2, 3, 6, 9, 8, 7, 4, 5]], [[[[1, 2], [3, 4]]], [1, 2, 4, 3]], [[[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]], [[[]], []]],
    h: 'Track four edges: top, bottom, left, right. Walk along each one, then move it inwards. Stop when the edges cross.',
    sol: 'function spiral(g) {\n  const out = [];\n  if (!g.length) return out;\n  let t = 0, b = g.length - 1, l = 0, r = g[0].length - 1;\n  while (t <= b && l <= r) {\n    for (let c = l; c <= r; c++) out.push(g[t][c]);\n    t++;\n    for (let i = t; i <= b; i++) out.push(g[i][r]);\n    r--;\n    if (t <= b) { for (let c = r; c >= l; c--) out.push(g[b][c]); b--; }\n    if (l <= r) { for (let i = b; i >= t; i--) out.push(g[i][l]); l++; }\n  }\n  return out;\n}' },
  { id: 'deepEqual', lv: 3, t: 'Deep equal', fn: 'deepEqual', d: 'Return <code>true</code> if <code>a</code> and <code>b</code> hold the same data: the same primitives, or arrays and objects with equal contents at every level. Key order doesn\'t matter.',
    tests: [[[{ a: [1, 2] }, { a: [1, 2] }], true], [[{ a: 1 }, { a: '1' }], false], [[[1, [2, 3]], [1, [2, 3]]], true], [[null, {}], false], [[{ a: 1, b: 2 }, { b: 2, a: 1 }], true], [[{ a: 1 }, { a: 1, b: 2 }], false]],
    h: 'If <code>a === b</code>, it\'s true. If either is not an object, or is <code>null</code>, it\'s false. Otherwise compare the key counts, then recurse on every key.',
    sol: 'function deepEqual(a, b) {\n  if (a === b) return true;\n  if (typeof a !== \'object\' || typeof b !== \'object\' || !a || !b) return false;\n  if (Array.isArray(a) !== Array.isArray(b)) return false;\n  const ka = Object.keys(a), kb = Object.keys(b);\n  if (ka.length !== kb.length) return false;\n  return ka.every(k => k in b && deepEqual(a[k], b[k]));\n}' },
  { id: 'minCoins', lv: 3, t: 'Fewest coins', fn: 'minCoins', d: 'Return the fewest coins from <code>coins</code> (unlimited of each) that add up to <code>amount</code>, or -1 if it can\'t be done. Watch out: always taking the biggest coin doesn\'t always work.',
    tests: [[[[1, 2, 5], 11], 3], [[[2], 3], -1], [[[1], 0], 0], [[[1, 3, 4], 6], 2]],
    h: 'Dynamic programming: <code>best[x]</code> is the fewest coins for amount x. <code>best[x] = 1 + min(best[x - coin])</code> over every coin.',
    sol: 'function minCoins(coins, amount) {\n  const best = new Array(amount + 1).fill(Infinity);\n  best[0] = 0;\n  for (let x = 1; x <= amount; x++) {\n    for (const c of coins) if (c <= x) best[x] = Math.min(best[x], best[x - c] + 1);\n  }\n  return best[amount] === Infinity ? -1 : best[amount];\n}' }
];
for (const c of CH) c.s = c.s || `function ${c.fn}(${c.sol.match(/\(([^)]*)\)/)[1]}) {\n  \n}`;
const LV = ['', 'Easy', 'Medium', 'Hard'];
const J = v => v === undefined ? 'undefined' : JSON.stringify(v);
const call = (c, args) => `${c.fn}(${args.map(J).join(', ')})`;
let cp = S.get('code', { solved: {}, src: {} }), chCur = null, runner = null, armed = {};
const WORKER = URL.createObjectURL(new Blob([`
const J = v => v === undefined ? 'undefined' : typeof v === 'function' ? '[function]' : JSON.stringify(v);
function eq(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return Number.isNaN(a) && Number.isNaN(b);
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && eq(a[k], b[k]));
}
onmessage = e => {
  const { code, fn, tests } = e.data, logs = [];
  const log = (...a) => { if (logs.length < 200) logs.push(a.map(x => typeof x === 'string' ? x : J(x)).join(' ')); };
  const con = { log, info: log, warn: log, error: log };
  let f;
  try { f = new Function('console', code + '\\n;return typeof ' + fn + ' === "function" ? ' + fn + ' : undefined;')(con); }
  catch (err) { postMessage({ error: err.name + ': ' + err.message, logs }); return; }
  if (typeof f !== 'function') { postMessage({ error: 'No function called ' + fn + ' was found. Keep the name from the starter code.', logs }); return; }
  const res = tests.map(([args, exp]) => {
    try { const got = f(...JSON.parse(JSON.stringify(args))); return { ok: eq(got, exp), got: J(got) }; }
    catch (err) { return { ok: false, got: err.name + ': ' + err.message }; }
  });
  postMessage({ res, logs });
};`], { type: 'text/javascript' }));
function arm(k, msg) { if (Date.now() - (armed[k] || 0) < 2500) { armed[k] = 0; return true; } armed[k] = Date.now(); $('ce-msg').textContent = msg; return false; }
function nextUnsolved(after) {
  const i = after ? CH.findIndex(c => c.id === after) : -1;
  for (let k = 1; k <= CH.length; k++) { const c = CH[(i + k) % CH.length]; if (!cp.solved[c.id]) return c; }
  return null;
}
function chList() {
  const n = CH.filter(c => cp.solved[c.id]).length, nx = nextUnsolved();
  const by = l => CH.filter(c => c.lv === l && cp.solved[c.id]).length + '/' + CH.filter(c => c.lv === l).length;
  strip('pg-code', { main: n + '/' + CH.length, label: 'Solved', cells: [[by(1), 'Easy'], [by(2), 'Medium'], [by(3), 'Hard']] });
  $('cl-next').hidden = !nx; if (nx) { $('cl-next').href = '#c-' + nx.id; $('cl-next').textContent = (n ? 'Next: ' : 'Start: ') + nx.t; }
  $('cl-list').innerHTML = [1, 2, 3].map(l => `<h3 class="lvh">${LV[l]}</h3><ul class="chs">` + CH.filter(c => c.lv === l).map(c =>
    `<li><a href="#c-${c.id}" class="${cp.solved[c.id] ? 'ok' : ''}"><span class="dot"></span><span><b>${esc(c.t)}</b><small class="mono">${esc(c.fn)}()</small></span></a></li>`).join('') + '</ul>').join('');
  $('code-meta').textContent = n + '/' + CH.length;
}
function chOpen(id) {
  const c = CH.find(x => x.id === id);
  if (!c) { location.hash = '#code'; return; }
  chCur = c; armed = {};
  $('cl').hidden = true; $('ce').hidden = false;
  $('code-back').href = '#code'; $('code-title').textContent = c.t;
  $('code-meta').textContent = (CH.indexOf(c) + 1) + '/' + CH.length;
  $('ce-lv').textContent = LV[c.lv] + (cp.solved[c.id] ? ' · solved' : '');
  $('ce-desc').innerHTML = c.d;
  $('ce-ex').innerHTML = c.tests.slice(0, 2).map(([a, e]) => `<code>${esc(call(c, a))}  →  ${esc(J(e))}</code>`).join('');
  $('ce-src').value = cp.src[c.id] ?? c.s;
  $('ce-out').innerHTML = ''; $('ce-msg').textContent = '';
  $('ce-hint').hidden = true; $('ce-hint').innerHTML = c.h;
  $('ce-sol').hidden = true; $('ce-sol').textContent = c.sol;
}
function chShow(r) {
  const c = chCur; if (!c) return;
  let h = '';
  if (r.error) h += `<div class="err-box">${esc(r.error)}</div>`;
  if (r.res) {
    const n = r.res.filter(x => x.ok).length, all = n === r.res.length;
    h += `<p class="sum ${all ? 'pass' : 'fail'}">${all ? 'All tests pass' : `${n} of ${r.res.length} tests pass`}</p>`;
    h += '<ul class="res">' + r.res.map((x, i) => {
      const [a, e] = c.tests[i];
      return `<li class="${x.ok ? 'pass' : 'fail'}"><code>${esc(call(c, a))}</code><span>expected <code>${esc(J(e))}</code>${x.ok ? '' : `, got <code>${esc(x.got)}</code>`}</span></li>`;
    }).join('') + '</ul>';
    if (all) {
      if (!cp.solved[c.id]) { cp.solved[c.id] = true; S.set('code', cp); Stats.add('code', { s: CH.filter(x => cp.solved[x.id]).length, id: c.id }); beep(660, .12); setTimeout(() => beep(990, .2), 130); }
      $('ce-lv').textContent = LV[c.lv] + ' · solved';
      const nx = nextUnsolved(c.id);
      h += nx ? `<a class="btn acc" href="#c-${nx.id}">Next: ${esc(nx.t)}</a>` : '<p class="sum pass">You solved all of them.</p>';
    }
  }
  if (r.logs && r.logs.length) h += `<p class="lbl">Console</p><pre class="logs">${esc(r.logs.join('\n'))}</pre>`;
  $('ce-out').innerHTML = h;
}
function chRun() {
  const c = chCur; if (!c) return;
  const code = $('ce-src').value;
  if (runner) runner.terminate();
  const w = runner = new Worker(WORKER);
  $('ce-out').innerHTML = '<p class="note">Running</p>';
  const stop = () => { clearTimeout(to); w.terminate(); if (runner === w) runner = null; };
  const to = setTimeout(() => { stop(); chShow({ error: 'Stopped after 3 seconds. Is there a loop that never ends, or a recursion that is too slow?' }); }, 3000);
  w.onmessage = e => { stop(); chShow(e.data); $('ce-out').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  w.onerror = e => { e.preventDefault(); stop(); chShow({ error: e.message || 'Something went wrong running your code.' }); };
  w.postMessage({ code, fn: c.fn, tests: c.tests });
}
const ta = $('ce-src');
function ins(t, back = 0) {
  ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end');
  if (back) ta.selectionStart = ta.selectionEnd = ta.selectionEnd - back;
  ta.dispatchEvent(new Event('input'));
}
ta.addEventListener('input', () => { if (chCur) { cp.src[chCur.id] = ta.value; S.set('code', cp); } });
ta.addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Tab') { e.preventDefault(); ins('  '); }
  else if (e.key === 'Enter' && !e.isComposing && !e.shiftKey) {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); return chRun(); }
    const s = ta.selectionStart, line = ta.value.slice(ta.value.lastIndexOf('\n', s - 1) + 1, s);
    e.preventDefault(); ins('\n' + line.match(/^\s*/)[0] + (/[{[(]\s*$/.test(line) ? '  ' : ''));
  }
});
const KEYS = [['Tab', '  '], ['{ }', '{}', 1], ['( )', '()', 1], ['[ ]', '[]', 1], [';', ';'], ['=', ' = '], ['=>', ' => '], ['===', ' === '], ["' '", "''", 1], ['<', ' < '], ['>', ' > '], ['+', ' + '], ['-', ' - '], ['*', ' * '], ['/', ' / '], ['%', ' % '], ['!', '!'], ['&&', ' && '], ['||', ' || '], ['.', '.'], [',', ', '], ['return', 'return '], ['const', 'const '], ['let', 'let '], ['for', 'for (let i = 0; i < ; i++) {}', 10], ['if', 'if () {}', 4]];
$('ce-keys').innerHTML = KEYS.map(([l], i) => `<button data-k="${i}" class="mono" aria-label="Insert ${esc(l)}">${esc(l)}</button>`).join('');
const doKey = b => { const [, t, back] = KEYS[+b.dataset.k]; ins(t, back || 0); };
$('ce-keys').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); doKey(b); } });
$('ce-keys').addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) doKey(b); });
$('ce-run').onclick = chRun;
$('ce-hintb').onclick = () => { $('ce-hint').hidden = !$('ce-hint').hidden; };
$('ce-reset').onclick = () => { if (!arm('reset', 'Tap Reset again to go back to the starter code.')) return; ta.value = chCur.s; delete cp.src[chCur.id]; S.set('code', cp); $('ce-out').innerHTML = ''; $('ce-msg').textContent = 'Starter code restored.'; };
$('ce-solb').onclick = () => {
  if (!$('ce-sol').hidden) { $('ce-sol').hidden = true; return; }
  if (!arm('sol', 'Tap Answer again to see one solution. Give it a real try first.')) return;
  $('ce-sol').hidden = false; $('ce-msg').textContent = 'One way to solve it. Type it yourself to make it stick.';
};
CARDS.code = () => { const n = CH.filter(c => cp.solved[c.id]).length; return { text: n ? n + '/' + CH.length + ' solved' : '' }; };
const CD = {
  enter(arg) {
    if (arg) return chOpen(arg);
    chCur = null; $('cl').hidden = false; $('ce').hidden = true;
    $('code-back').href = '#'; $('code-title').textContent = 'Code challenges'; chList();
  },
  leave() { if (runner) { runner.terminate(); runner = null; } chCur = null; },
  key() {}
};

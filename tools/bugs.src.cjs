// Source for data/bugs.json. Build and verify with: node tools/build-bugs.cjs
// L(cat, level, goal, code, bugLines, fix, harness, why, fixLine?)  "tap the buggy line"
//   bugLines: accepted 1-based lines, first one is highlighted. fix replaces fixLine (default bugLines[0]).
//   harness: hidden statements that call the code; buggy and fixed versions must print different things.
// O(cat, level, code, answer, options, why)                         "what does this print?"
//   The build runs the code and checks the real output equals answer. "throws X" means an uncaught X.
const L = (c, l, g, code, bug, fix, t, why, fixLine) => ({ k: 'line', c, l, g, code, bug: [].concat(bug), fix, t, why, fixLine });
const O = (c, l, code, ans, opts, why) => ({ k: 'out', c, l, code, ans, opts, why });
const NPE = 'throws NullPointerException', CME = 'throws ConcurrentModificationException', UOE = 'throws UnsupportedOperationException', AE = 'throws ArithmeticException';

module.exports = [
/* ============ OFF-BY-ONE ============ */
L('off', 1, 'sum() should add every element.', `static int sum(int[] a) {
  int total = 0;
  for (int i = 0; i <= a.length; i++) {
    total += a[i];
  }
  return total;
}`, 3, `  for (int i = 0; i < a.length; i++) {`, `System.out.println(sum(new int[]{1, 2, 3}));`,
  'i <= a.length reads one past the end and throws ArrayIndexOutOfBoundsException.'),
L('off', 1, 'last() should return the last element.', `static int last(int[] a) {
  if (a.length == 0) {
    throw new IllegalArgumentException();
  }
  return a[a.length];
}`, 5, `  return a[a.length - 1];`, `System.out.println(last(new int[]{4, 5, 6}));`,
  'The last index is length - 1.'),
L('off', 1, 'countdown(3) should return "3 2 1 0".', `static String countdown(int n) {
  StringBuilder sb = new StringBuilder();
  for (int i = n; i > 0; i--) {
    sb.append(i).append(' ');
  }
  return sb.toString().trim();
}`, 3, `  for (int i = n; i >= 0; i--) {`, `System.out.println(countdown(3));`,
  'i > 0 stops before 0; use i >= 0.'),
L('off', 2, 'firstWord() should return the first word, without the space.', `static String firstWord(String s) {
  int space = s.indexOf(' ');
  if (space < 0) {
    return s;
  }
  return s.substring(0, space + 1);
}`, 6, `  return s.substring(0, space);`, `System.out.println("[" + firstWord("hello world") + "]");`,
  'substring\'s end index is excluded, so space + 1 keeps the space.'),
L('off', 2, 'find() should return the index of x in the sorted array, or -1.', `static int find(int[] a, int x) {
  int lo = 0, hi = a.length;
  while (lo <= hi) {
    int mid = (lo + hi) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`, 2, `  int lo = 0, hi = a.length - 1;`, `System.out.println(find(new int[]{1, 3, 5}, 9));`,
  'With lo <= hi, hi must start at length - 1 or mid can land past the end.'),
L('off', 1, 'daysBetween(3, 5) should be 3: both days count.', `static int daysBetween(int from, int to) {
  // inclusive: 3 to 5 is 3 days
  int days = 0;
  for (int d = from; d < to; d++) {
    days++;
  }
  return days;
}`, 4, `  for (int d = from; d <= to; d++) {`, `System.out.println(daysBetween(3, 5));`,
  'd < to leaves out the last day; the range includes it.'),
L('off', 2, 'reverse() should reverse the array in place.', `static void reverse(int[] a) {
  for (int i = 0; i < a.length; i++) {
    int j = a.length - 1 - i;
    int tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
}`, 2, `  for (int i = 0; i < a.length / 2; i++) {`, `int[] a = {1, 2, 3, 4}; reverse(a); System.out.println(Arrays.toString(a));`,
  'Looping the full length swaps every pair twice, which undoes the reverse. Stop at the middle.'),
L('off', 2, 'pages(11, 5) should be 3: a part-filled page still counts.', `static int pages(int items, int perPage) {
  if (items == 0) {
    return 0;
  }
  return items / perPage;
}`, 5, `  return (items + perPage - 1) / perPage;`, `System.out.println(pages(11, 5));`,
  'Integer division rounds down, so the last partial page is lost.'),
L('off', 3, 'maxWindow() should return the largest sum of k neighbouring values.', `static int maxWindow(int[] a, int k) {
  int sum = 0;
  for (int i = 0; i < k; i++) sum += a[i];
  int best = sum;
  for (int i = k; i < a.length - 1; i++) {
    sum += a[i] - a[i - k];
    best = Math.max(best, sum);
  }
  return best;
}`, 5, `  for (int i = k; i < a.length; i++) {`, `System.out.println(maxWindow(new int[]{1, 2, 3, 9}, 2));`,
  'a.length - 1 skips the last window.'),
L('off', 3, 'isPalindrome() should compare the string from both ends.', `static boolean isPalindrome(String s) {
  int i = 0, j = s.length();
  while (i < j) {
    if (s.charAt(i) != s.charAt(j)) {
      return false;
    }
    i++;
    j--;
  }
  return true;
}`, 2, `  int i = 0, j = s.length() - 1;`, `System.out.println(isPalindrome("abba"));`,
  'j must start at the last index, length() - 1.'),
L('off', 1, 'max() should return the largest value.', `static int max(int[] a) {
  int best = a[0];
  for (int i = 1; i < a.length - 1; i++) {
    if (a[i] > best) {
      best = a[i];
    }
  }
  return best;
}`, 3, `  for (int i = 1; i < a.length; i++) {`, `System.out.println(max(new int[]{1, 5, 9}));`,
  'length - 1 never checks the last element.'),
L('off', 2, 'letterCounts() should count each lowercase letter a to z.', `static int[] letterCounts(String s) {
  int[] counts = new int[25];
  for (char c : s.toCharArray()) {
    counts[c - 'a']++;
  }
  return counts;
}`, 2, `  int[] counts = new int[26];`, `System.out.println(letterCounts("zoo")[25]);`,
  'There are 26 letters, so index 25 (\'z\') needs an array of 26.'),
L('off', 3, 'countRight() should count cells equal to the cell on their right.', `static int countRight(int[][] g) {
  int n = 0;
  for (int r = 0; r < g.length; r++) {
    for (int c = 0; c < g[r].length; c++) {
      if (g[r][c] == g[r][c + 1]) n++;
    }
  }
  return n;
}`, 4, `    for (int c = 0; c < g[r].length - 1; c++) {`, `System.out.println(countRight(new int[][]{{1, 1, 2}}));`,
  'The last column has no right neighbour, so stop one column early.'),
L('off', 2, 'stars(3) should return "***".', `static String stars(int n) {
  String s = "";
  for (int i = 1; i < n; i++) {
    s += "*";
  }
  return s;
}`, 3, `  for (int i = 0; i < n; i++) {`, `System.out.println(stars(3));`,
  'Starting at 1 with i < n runs only n - 1 times.'),
L('off', 3, 'joinAll() should join with ", " and no separator at the end.', `static String joinAll(List<String> xs) {
  StringBuilder sb = new StringBuilder();
  for (String x : xs) {
    sb.append(x).append(", ");
  }
  sb.setLength(sb.length() - 1);
  return sb.toString();
}`, 6, `  sb.setLength(Math.max(0, sb.length() - 2));`, `System.out.println("[" + joinAll(List.of("a", "b")) + "]");`,
  'The separator is two characters long, so trim two.'),
O('off', 1, `int[] a = {10, 20, 30};
int sum = 0;
for (int i = 1; i < a.length; i++) {
  sum += a[i];
}
System.out.println(sum);`, '50', ['60', '50', '30', 'throws ArrayIndexOutOfBoundsException'],
  'The loop starts at index 1, so the 10 is skipped.'),
O('off', 1, `String s = "flight";
int n = s.length();
String a = s.substring(1, 4);
String b = s.substring(n - 2);
System.out.println(a + "|" + b);`, 'lig|ht', ['lig|ht', 'ligh|ht', 'fli|ght', 'lig|t'],
  'substring(1, 4) takes indexes 1 to 3; the end is excluded.'),
O('off', 1, `int count = 0;
for (int i = 0; i <= 10; i += 2) {
  count++;
}
System.out.println(count);
System.out.println(count * 2);`, '6\n12', ['5\n10', '6\n12', '11\n22', '10\n20'],
  'i is 0, 2, 4, 6, 8, 10: <= includes 10, so six rounds.'),
O('off', 2, `int i = 0;
int[] a = new int[3];
while (i < 3) {
  a[i] = i * i;
  i++;
}
System.out.println(a[2] + i);`, '7', ['7', '6', '4', '9'],
  'After the loop i is 3, and a[2] is 2 * 2 = 4.'),
O('off', 2, `List<Integer> xs = new ArrayList<>();
for (int i = 5; i > 0; i--) {
  xs.add(i);
}
System.out.println(xs.size() + " " + xs.get(4));`, '5 1', ['5 1', '4 1', '5 0', 'throws IndexOutOfBoundsException'],
  'i runs 5, 4, 3, 2, 1: five values, and index 4 is the last one.'),
O('off', 2, `String s = "runway";
int last = s.length() - 1;
char c1 = s.charAt(last);
char c2 = s.charAt(s.length() / 2);
System.out.println("" + c1 + c2);`, 'yw', ['yw', 'ya', 'yn', 'wa'],
  'Index 5 is the last character, and 6 / 2 = 3 is \'w\'.'),
O('off', 2, `int[] a = {3, 1, 4, 1, 5};
int x = 0;
for (int i = a.length - 1; i > 0; i--) {
  x += a[i];
}
System.out.println(x);`, '11', ['14', '11', '10', '13'],
  'i > 0 stops before index 0, so the 3 is skipped.'),
O('off', 3, `int n = 0;
for (int i = 0; i < 4; i++) {
  for (int j = i; j < 4; j++) {
    n++;
  }
}
System.out.println(n);`, '10', ['16', '10', '6', '12'],
  'The inner loop runs 4, 3, 2, then 1 times.'),
O('off', 3, `String s = "abc";
String out = "";
for (int i = s.length(); i > 0; i--) {
  out += s.charAt(i - 1);
}
System.out.println(out + out.length());`, 'cba3', ['cba3', 'cb2', 'throws StringIndexOutOfBoundsException', 'bca3'],
  'Starting at length and reading i - 1 visits indexes 2, 1, 0.'),
O('off', 1, `int[] a = new int[5];
a[0] = 1;
for (int i = 1; i < a.length; i++) {
  a[i] = a[i - 1] * 2;
}
System.out.println(a[a.length - 1]);`, '16', ['32', '16', '8', '0'],
  'Five slots: 1, 2, 4, 8, 16.'),
O('off', 2, `String csv = "a,b,,c,";
String[] parts = csv.split(",");
int empty = 0;
for (String p : parts) if (p.isEmpty()) empty++;
System.out.println(parts.length + " " + empty);`, '4 1', ['5 2', '4 1', '4 0', '3 0'],
  'split keeps the empty field in the middle but drops empty ones at the end.'),
O('off', 3, `int lo = 0, hi = 10, steps = 0;
while (lo < hi) {
  int mid = (lo + hi) / 2;
  lo = mid + 1;
  steps++;
}
System.out.println(steps + " " + lo);`, '3 10', ['3 10', '4 10', '3 9', '5 11'],
  'lo jumps 0 → 6 → 9 → 10: three steps.'),
O('off', 1, `int total = 0;
for (int i = 1; i <= 5; i++) {
  total += i;
}
System.out.println(total);`, '15', ['15', '10', '14', '21'],
  '<= 5 includes 5: 1 + 2 + 3 + 4 + 5 = 15.'),
L('off', 2, 'inRange() should be true when lo <= x <= hi.', `static boolean inRange(int x, int lo, int hi) {
  if (lo > hi) {
    return false;
  }
  return x > lo && x <= hi;
}`, 5, `  return x >= lo && x <= hi;`, `System.out.println(inRange(1, 1, 3));`,
  'x > lo leaves out lo itself.'),
L('off', 3, 'range(2, 5) should return [2, 3, 4]: "to" is excluded.', `static List<Integer> range(int from, int to) {
  // to is excluded
  List<Integer> out = new ArrayList<>();
  for (int i = from; i <= to; i++) {
    out.add(i);
  }
  return out;
}`, 4, `  for (int i = from; i < to; i++) {`, `System.out.println(range(2, 5));`,
  '<= adds "to" itself, which should be left out.'),

/* ============ NULL HANDLING ============ */
L('null', 1, 'nameLength() should return 0 for null or empty names.', `static int nameLength(String name) {
  if (name.isEmpty() || name == null) {
    return 0;
  }
  return name.length();
}`, 2, `  if (name == null || name.isEmpty()) {`, `System.out.println(nameLength(null));`,
  'The null check has to come first: isEmpty() on null throws before == null runs.'),
L('null', 1, 'greet(null) should return "Hello, guest".', `static String greet(String name) {
  String n = name.trim();
  if (n == null) {
    return "Hello, guest";
  }
  return "Hello, " + n;
}`, 2, `  String n = name == null ? null : name.trim();`, `System.out.println(greet(null));`,
  'trim() runs before the null check, so null throws.'),
L('null', 2, 'stock() should return 0 for items not in the map.', `static int stock(Map<String, Integer> m, String item) {
  // missing items have 0 in stock
  int n = m.get(item);
  if (n < 0) {
    return 0;
  }
  return n;
}`, 3, `  int n = m.getOrDefault(item, 0);`, `System.out.println(stock(new HashMap<>(), "tea"));`,
  'get() returns null for a missing key, and unboxing null into an int throws.'),
L('null', 1, 'isAdmin(null) should return false.', `static boolean isAdmin(String role) {
  if (role.equals("admin")) {
    return true;
  }
  return false;
}`, 2, `  if ("admin".equals(role)) {`, `System.out.println(isAdmin(null));`,
  'Calling equals on null throws. Put the literal first: "admin".equals(role).'),
L('null', 2, 'total() should skip null entries.', `static int total(List<Integer> xs) {
  int sum = 0;
  for (Integer x : xs) {
    sum += x;
  }
  return sum;
}`, 4, `    if (x != null) sum += x;`, `System.out.println(total(Arrays.asList(1, null, 2)));`,
  'Adding a null Integer unboxes it, which throws.'),
L('null', 2, 'first() should return "none" when the list is null or empty.', `static String first(List<String> xs) {
  if (xs.isEmpty()) {
    return "none";
  }
  return xs.get(0);
}`, 2, `  if (xs == null || xs.isEmpty()) {`, `System.out.println(first(null));`,
  'xs.isEmpty() on a null list throws before you can return "none".'),
L('null', 2, 'city() should return "unknown" if the user or address is missing.', `static String city(User u) {
  if (u.address != null) {
    return u.address.city;
  }
  return "unknown";
}
static class Address { String city = "Oslo"; }
static class User { Address address; }`, 2, `  if (u != null && u.address != null) {`, `System.out.println(city(null));`,
  'u itself can be null, so check it before reading u.address.'),
L('null', 3, 'initials() should cope with a null first or last name.', `static String initials(String first, String last) {
  // either name may be null
  String a = first.substring(0, 1);
  String b = last == null ? "" : last.substring(0, 1);
  return a + b;
}`, 3, `  String a = first == null ? "" : first.substring(0, 1);`, `System.out.println(initials(null, "Lee"));`,
  'last is guarded but first isn\'t.'),
L('null', 2, 'same() should compare safely when either value is null.', `static boolean same(String a, String b) {
  if (a == null && b == null) {
    return true;
  }
  return a.equals(b);
}`, 5, `  return a != null && a.equals(b);`, `System.out.println(same(null, "x"));`,
  'If only a is null, a.equals(b) throws. Objects.equals(a, b) handles all cases.'),
L('null', 2, 'totalLength() should add up the lengths of the names that are set.', `static int totalLength(int n) {
  String[] names = new String[n];
  names[0] = "Ann";
  int len = 0;
  for (String s : names) len += s.length();
  return len;
}`, 5, `  for (String s : names) if (s != null) len += s.length();`, `System.out.println(totalLength(2));`,
  'new String[n] fills every slot with null.'),
L('null', 3, 'code() should return 0 for null.', `static int code(String s) {
  switch (s) {
    case "a": return 1;
    case "b": return 2;
    default: return 0;
  }
}`, 2, `  switch (s == null ? "" : s) {`, `System.out.println(code(null));`,
  'A switch on a null String throws NullPointerException; default doesn\'t catch it.'),
L('null', 2, 'status() should return "standard" when "vip" isn\'t set.', `static String status(Map<String, Boolean> flags) {
  if (flags.get("vip")) {
    return "VIP";
  }
  return "standard";
}`, 2, `  if (Boolean.TRUE.equals(flags.get("vip"))) {`, `System.out.println(status(new HashMap<>()));`,
  'A missing key gives null, and if (null) throws when the Boolean is unboxed.'),
L('null', 1, 'longName(null) should return false.', `static boolean longName(String s) {
  // null counts as not long
  boolean longer = s.length() > 10;
  return longer;
}`, 3, `  boolean longer = s != null && s.length() > 10;`, `System.out.println(longName(null));`,
  'Check for null before calling length().'),
O('null', 3, `// saved was never set
Integer saved = null;
boolean hasSaved = true;
int v = hasSaved ? saved : 0;
System.out.println(v);`, NPE, ['null', '0', NPE, 'does not compile'],
  'The ternary\'s type is int, so saved is unboxed, and unboxing null throws.'),
O('null', 1, `String s = null;
String t = s + "!";
System.out.println(t);
int n = t.length();
System.out.println(n);`, 'null!\n5', ['null!\n5', '!\n1', NPE, 'null\n4'],
  'String concatenation turns null into the text "null".'),
O('null', 1, `String[] seats = new String[3];
seats[1] = "B";
for (String s : seats) {
  System.out.print(s + " ");
}
System.out.println();`, 'null B null', ['null B null', 'B', NPE, '0 B 0'],
  'Empty slots in a String array are null, and printing null shows "null".'),
O('null', 2, `Map<String, Integer> m = new HashMap<>();
m.put("a", 1);
Integer x = m.get("b");
System.out.println(x);
System.out.println(x == null);`, 'null\ntrue', ['null\ntrue', '0\nfalse', NPE, '0\ntrue'],
  'get() returns null for a missing key. Nothing is unboxed here, so nothing throws.'),
O('null', 2, `Map<String, Integer> m = new HashMap<>();
m.put("a", 1);
m.put("c", 3);
int x = m.get("b");
System.out.println(x);`, NPE, ['0', 'null', NPE, '3'],
  'Storing null into an int unboxes it, which throws.'),
O('null', 1, `String a = null;
if (a == null || a.isEmpty()) {
  System.out.println("empty");
} else {
  System.out.println("value");
}`, 'empty', ['empty', 'value', NPE, 'nothing is printed'],
  '|| stops at the first true part, so isEmpty() never runs.'),
O('null', 2, `String a = null;
if (a == null | a.isEmpty()) {
  System.out.println("empty");
} else {
  System.out.println("value");
}`, NPE, ['empty', 'value', NPE, 'nothing is printed'],
  'A single | evaluates both sides, so a.isEmpty() runs on null.'),
O('null', 2, `List<String> xs = new ArrayList<>();
xs.add(null);
xs.add("b");
System.out.println(xs.size());
System.out.println(xs.contains(null));`, '2\ntrue', ['2\ntrue', '1\nfalse', NPE, '2\nfalse'],
  'ArrayList accepts null elements.'),
O('null', 3, `// List.of makes an unmodifiable list
List<String> xs = List.of("a", "b");
String target = null;
boolean found = xs.contains(target);
System.out.println(found);`, NPE, ['false', 'true', NPE, 'null'],
  'Lists from List.of reject null, even in contains().'),
O('null', 3, `// o holds no object
Object o = null;
String s = String.valueOf(o);
int n = s.length();
System.out.println(s + " " + n);`, 'null 4', ['null 4', '0', NPE, 'null 0'],
  'String.valueOf(Object) returns the text "null" for null.'),
O('null', 3, `// part was never filled in
StringBuilder sb = new StringBuilder();
String part = null;
sb.append("x").append(part);
System.out.println(sb.length());`, '5', ['1', '5', NPE, '4'],
  'append(null) adds the four letters "null".'),
O('null', 1, `// a has no value yet
Integer a = null;
Integer b = 5;
System.out.println(b.equals(a));
System.out.println(a == null);`, 'false\ntrue', ['false\ntrue', NPE, 'true\ntrue', 'false\nfalse'],
  'equals(null) simply returns false; only calling a method on null throws.'),
O('null', 3, `String s = null;
switch (String.valueOf(s)) {
  case "null": System.out.println("A"); break;
  default: System.out.println("B");
}`, 'A', ['A', 'B', NPE, 'nothing is printed'],
  'String.valueOf on a null variable gives the text "null", which matches the case.'),
L('null', 2, 'nickname() should return "anon" when there is no nickname.', `static String nickname(Optional<String> nick) {
  // may be empty
  String n = nick.get();
  return n.isEmpty() ? "anon" : n;
}`, 3, `  String n = nick.orElse("");`, `System.out.println(nickname(Optional.empty()));`,
  'get() on an empty Optional throws NoSuchElementException; use orElse.'),
L('null', 1, 'count(null) should return 0.', `static int count(int[] xs) {
  // a null array counts as 0
  if (xs.length == 0) {
    return 0;
  }
  return xs.length;
}`, 3, `  if (xs == null || xs.length == 0) {`, `System.out.println(count(null));`,
  'Reading .length of a null array throws.'),
O('null', 2, `// b is missing
String a = "x";
String b = null;
System.out.println(a.equals(b));
System.out.println(Objects.equals(b, a));`, 'false\nfalse', ['false\nfalse', NPE, 'false\ntrue', 'true\nfalse'],
  'Both are safe: a isn\'t null, and Objects.equals handles null.'),
O('null', 3, `// s starts as null
String s = null;
s += "abc";
System.out.println(s);
System.out.println(s.length());`, 'nullabc\n7', ['nullabc\n7', 'abc\n3', NPE, 'null\n4'],
  '+= on a null String produces "nullabc".'),

/* ============ OVERFLOW AND NUMBER TRAPS ============ */
L('ovf', 1, 'totalBytes() should return the total without overflowing.', `static long totalBytes(int files, int sizeEach) {
  if (files <= 0) {
    return 0;
  }
  long total = files * sizeEach;
  return total;
}`, 5, `  long total = (long) files * sizeEach;`, `System.out.println(totalBytes(100000, 100000));`,
  'files * sizeEach is int math and overflows before it is stored in the long.'),
L('ovf', 1, 'average() should work for large positive ints.', `static int average(int a, int b) {
  // a and b can be close to Integer.MAX_VALUE
  if (a == b) return a;
  int avg = (a + b) / 2;
  return avg;
}`, 4, `  int avg = a + (b - a) / 2;`, `System.out.println(average(2000000000, 2000000002));`,
  'a + b overflows int. a + (b - a) / 2 stays in range.'),
L('ovf', 2, 'factorial() should be correct up to n = 20.', `static long factorial(int n) {
  int r = 1;
  for (int i = 2; i <= n; i++) {
    r *= i;
  }
  return r;
}`, 2, `  long r = 1;`, `System.out.println(factorial(13));`,
  'r is an int, so it overflows at 13!. It needs to be a long.'),
L('ovf', 2, 'distance() should work for any two ints.', `static long distance(int a, int b) {
  // a and b can be any int
  int d = a - b;
  return Math.abs(d);
}`, 3, `  long d = (long) a - b;`, `System.out.println(distance(Integer.MAX_VALUE, -1));`,
  'a - b overflows as int before abs runs. Do the subtraction in long.'),
L('ovf', 1, 'sumBytes() should return the sum of all values.', `static int sumBytes(byte[] data) {
  byte total = 0;
  for (byte b : data) {
    total += b;
  }
  return total;
}`, 2, `  int total = 0;`, `System.out.println(sumBytes(new byte[]{100, 100}));`,
  'A byte only holds -128 to 127, so the total wraps around.'),
L('ovf', 2, 'daysToMillis(30) should be 2592000000.', `static long daysToMillis(int days) {
  if (days < 0) {
    throw new IllegalArgumentException();
  }
  return days * 24 * 60 * 60 * 1000;
}`, 5, `  return days * 24L * 60 * 60 * 1000;`, `System.out.println(daysToMillis(30));`,
  'Every number is an int, so the product overflows before it becomes a long. Use 24L.'),
L('ovf', 3, 'bucket() must return a value from 0 to buckets - 1.', `static int bucket(int hash, int buckets) {
  // must return 0 to buckets - 1
  int h = Math.abs(hash);
  return h % buckets;
}`, 3, `  int h = Math.floorMod(hash, buckets);`, `System.out.println(bucket(Integer.MIN_VALUE, 10));`,
  'Math.abs(Integer.MIN_VALUE) overflows and stays negative.'),
L('ovf', 2, 'compare() should be negative when a < b.', `static int compare(int a, int b) {
  // negative if a < b, positive if a > b
  if (a == b) return 0;
  return a - b;
}`, 4, `  return Integer.compare(a, b);`, `System.out.println(compare(-2000000000, 2000000000) < 0);`,
  'a - b overflows for far-apart values and flips the sign.'),
L('ovf', 3, 'mid() should return the middle of two valid indexes.', `static int mid(int lo, int hi) {
  // lo and hi are valid array indexes
  int m = (lo + hi) / 2;
  return m;
}`, 3, `  int m = lo + (hi - lo) / 2;`, `System.out.println(mid(2000000000, 2100000000));`,
  'lo + hi can overflow for huge indexes; lo + (hi - lo) / 2 can\'t.'),
L('ovf', 2, 'percent(50000000, 100000000) should be 50.', `static int percent(int part, int whole) {
  // part and whole up to 100 million
  if (whole == 0) return 0;
  return part * 100 / whole;
}`, 4, `  return (int) ((long) part * 100 / whole);`, `System.out.println(percent(50000000, 100000000));`,
  'part * 100 overflows int once part is above about 21 million.'),
L('ovf', 1, 'shift(\'y\', 3) should give \'b\': it wraps from z to a.', `static char shift(char c, int k) {
  // lowercase letter, wraps from z to a
  int i = c - 'a';
  return (char) ('a' + (i + k));
}`, 4, `  return (char) ('a' + (i + k) % 26);`, `System.out.println(shift('y', 3));`,
  'Without % 26 the letter runs past \'z\' into other characters.'),
L('ovf', 3, 'sum() should return the correct total as a long.', `static long sum(int[] xs) {
  int total = 0;
  for (int x : xs) {
    total += x;
  }
  return total;
}`, 2, `  long total = 0;`, `System.out.println(sum(new int[]{2000000000, 2000000000}));`,
  'total is an int, so it overflows before it is returned as a long.'),
L('ovf', 2, 'secondsIn(100) should be 3153600000.', `static long secondsIn(int years) {
  // up to 1000 years
  int perYear = 365 * 24 * 3600;
  return years * perYear;
}`, 4, `  return (long) years * perYear;`, `System.out.println(secondsIn(100));`,
  'years * perYear is int math, so it overflows past about 68 years.'),
O('ovf', 1, `int big = Integer.MAX_VALUE;
big = big + 1;
System.out.println(big);
int small = Integer.MIN_VALUE;
System.out.println(big == small);`, '-2147483648\ntrue', ['2147483648\nfalse', '-2147483648\ntrue', AE, '2147483647\nfalse'],
  'int arithmetic wraps from the largest value to the smallest without an error.'),
O('ovf', 1, `byte b = 127;
b++;
System.out.println(b);
b = (byte) 200;
System.out.println(b);`, '-128\n-56', ['128\n200', '-128\n-56', '127\n127', AE],
  'A byte holds -128 to 127, so values wrap around.'),
O('ovf', 2, `int a = 1_000_000;
int b = 3_000;
long c = a * b;
long d = (long) a * b;
System.out.println(c + " " + d);`, '-1294967296 3000000000', ['3000000000 3000000000', '-1294967296 3000000000', AE, '-1294967296 -1294967296'],
  'a * b overflows as int before being stored. The cast makes it long math.'),
O('ovf', 2, `// abs should be positive, right?
int x = Math.abs(Integer.MIN_VALUE);
System.out.println(x);
boolean neg = x < 0;
System.out.println(neg);`, '-2147483648\ntrue', ['2147483648\nfalse', '-2147483648\ntrue', AE, '0\nfalse'],
  '+2147483648 doesn\'t fit in an int, so abs returns MIN_VALUE unchanged.'),
O('ovf', 2, `double d = 1e20;
int i = (int) d;
long l = (long) d;
System.out.println(i);
System.out.println(l == Long.MAX_VALUE);`, '2147483647\ntrue', ['2147483647\ntrue', '-2147483648\nfalse', AE, '100000000000000000000\nfalse'],
  'Casting a too-big double to int or long clamps to the largest value.'),
O('ovf', 3, `// char is a number underneath
char c = 'z';
c += 1;
System.out.println(c);
System.out.println((int) c);`, '{\n123', ['a\n97', '{\n123', 'z1\n123', AE],
  '\'z\' is 122, so \'z\' + 1 is 123, the character \'{\'.'),
O('ovf', 1, `// three ways to divide 7 by 2
int a = 7 / 2;
double b = 7 / 2;
double c = 7 / 2.0;
System.out.println(a + " " + b + " " + c);`, '3 3.0 3.5', ['3 3.5 3.5', '3 3.0 3.5', '3.5 3.5 3.5', '3 3 3.5'],
  '7 / 2 is integer division even when the result is stored in a double.'),
O('ovf', 3, `// both add 1 to the largest int
long a = Integer.MAX_VALUE + 1;
long b = Integer.MAX_VALUE + 1L;
System.out.println(a);
System.out.println(b);`, '-2147483648\n2147483648', ['2147483648\n2147483648', '-2147483648\n2147483648', '-2147483648\n-2147483648', '2147483648\n-2147483648'],
  'The first sum is int math and overflows before it becomes a long.'),
O('ovf', 3, `int total = 0;
for (int i = 0; i < 3; i++) {
  total += Integer.MAX_VALUE;
}
System.out.println(total);`, '2147483645', ['6442450941', '2147483645', '-3', AE],
  'Each addition wraps around. After three, the int lands on 2147483645.'),
O('ovf', 2, `int a = Integer.MAX_VALUE;
try {
  int b = Math.addExact(a, 1);
  System.out.println(b);
} catch (ArithmeticException e) {
  System.out.println("overflow");
}`, 'overflow', ['-2147483648', 'overflow', '2147483648', '0'],
  'addExact throws ArithmeticException instead of wrapping around.'),
O('ovf', 2, `// short tops out at 32767
short s = Short.MAX_VALUE;
int i = s + 1;
short t = (short) (s + 1);
System.out.println(i + " " + t);`, '32768 -32768', ['32768 32768', '32768 -32768', '-32768 -32768', AE],
  's + 1 is done in int, so i is fine. Casting back to short wraps.'),
O('ovf', 3, `// one day, in microseconds and milliseconds
long micros = 24 * 60 * 60 * 1000 * 1000;
long millis = 24 * 60 * 60 * 1000;
long ratio = micros / millis;
System.out.println(ratio);`, '5', ['1000', '5', '0', AE],
  'The micros product overflows as int before it becomes a long.'),
O('ovf', 3, `int count = 0;
for (int i = Integer.MAX_VALUE - 2; i > 0; i++) {
  count++;
}
System.out.println(count);`, '3', ['2', '3', 'it never stops', AE],
  'After MAX_VALUE, i++ wraps to a negative number and the loop ends.'),
O('ovf', 3, `// 2 to the power 24
float f = 16_777_216f;
float g = f + 1;
boolean same = f == g;
System.out.println(same);`, 'true', ['true', 'false', AE, 'does not compile'],
  'float has 24 bits of precision, so the + 1 is lost.'),
O('ovf', 2, `// money as doubles
double a = 0.1 + 0.2;
double b = 0.3;
System.out.println(a == b);
System.out.println(a);`, 'false\n0.30000000000000004', ['true\n0.3', 'false\n0.30000000000000004', 'false\n0.3', 'true\n0.30000000000000004'],
  '0.1 and 0.2 can\'t be stored exactly, so the sum is slightly off.'),
L('ovf', 2, 'square(100000) should be 10000000000.', `static long square(int x) {
  // x can be up to 100,000
  if (x < 0) x = -x;
  long sq = x * x;
  return sq;
}`, 4, `  long sq = (long) x * x;`, `System.out.println(square(100000));`,
  'x * x is int math and overflows before it is widened.'),
L('ovf', 3, 'mean({1, 2}) should be 1.5.', `static double mean(int[] xs) {
  int sum = 0;
  for (int x : xs) sum += x;
  return sum / xs.length;
}`, 4, `  return (double) sum / xs.length;`, `System.out.println(mean(new int[]{1, 2}));`,
  'int / int drops the decimals before the result becomes a double.'),

/* ============ EQUALS VS == ============ */
L('eq', 1, 'isYes("YES") should return true.', `static boolean isYes(String answer) {
  if (answer == null) return false;
  String a = answer.trim().toLowerCase();
  return a == "yes";
}`, 4, `  return a.equals("yes");`, `System.out.println(isYes("YES"));`,
  '== checks whether two references are the same object. Use equals for text.'),
L('eq', 1, 'countBob() should count every "Bob".', `static int countBob(List<String> names) {
  int n = 0;
  for (String s : names) {
    if (s == "Bob") n++;
  }
  return n;
}`, 4, `    if (s.equals("Bob")) n++;`, `System.out.println(countBob(List.of(new String("Bob"), "Bob")));`,
  'Strings built at runtime are separate objects, so == misses them.'),
L('eq', 2, 'sameScore(1000, 1000) should be true.', `static boolean sameScore(Integer a, Integer b) {
  // scores can be any int
  if (a == null || b == null) return false;
  return a == b;
}`, 4, `  return a.equals(b);`, `System.out.println(sameScore(1000, 1000));`,
  '== on Integer objects compares references; only -128 to 127 are cached.'),
O('eq', 3, `static class P {
  int x;
  P(int x) { this.x = x; }
  public boolean equals(Object o) {
    return o instanceof P q && q.x == x;
  }
}
public static void main(String[] a) {
  Set<P> s = new HashSet<>();
  s.add(new P(1));
  System.out.println(s.contains(new P(1)));
}`, 'false', ['true', 'false', NPE, 'does not compile'],
  'equals was overridden without hashCode, so the HashSet looks in the wrong bucket.'),
L('eq', 2, 'sameSeats() should be true when both arrays hold the same numbers.', `static boolean sameSeats(int[] a, int[] b) {
  // same numbers in the same order
  if (a == null || b == null) return a == b;
  return a.equals(b);
}`, 4, `  return Arrays.equals(a, b);`, `System.out.println(sameSeats(new int[]{1, 2}, new int[]{1, 2}));`,
  'Arrays don\'t override equals, so a.equals(b) is the same as ==.'),
L('eq', 3, 'sameText() should compare the text inside two builders.', `static boolean sameText(StringBuilder a, StringBuilder b) {
  // compares the text inside
  if (a == b) return true;
  return a.equals(b);
}`, 4, `  return a.toString().equals(b.toString());`, `System.out.println(sameText(new StringBuilder("hi"), new StringBuilder("hi")));`,
  'StringBuilder doesn\'t override equals, so it compares references.'),
L('eq', 2, 'sameId() should be true for equal ids.', `static boolean sameId(Long a, Long b) {
  // ids are large numbers
  if (a == null) return b == null;
  return a == b;
}`, 4, `  return a.equals(b);`, `System.out.println(sameId(5000000000L, 5000000000L));`,
  'Long values outside -128 to 127 are separate objects, so == fails.'),
L('eq', 3, 'hasId(List.of(7L), 7) should be true.', `static boolean hasId(List<Long> ids, int id) {
  for (Long x : ids) {
    if (x.equals(id)) return true;
  }
  return false;
}`, 3, `    if (x.equals((long) id)) return true;`, `System.out.println(hasId(List.of(7L), 7));`,
  'Long.equals(Integer) is always false: the types differ, even for the same number.'),
L('eq', 1, 'startsWithA("Apple") should be true.', `static boolean startsWithA(String s) {
  if (s.isEmpty()) return false;
  String first = s.substring(0, 1);
  return first == "A";
}`, 4, `  return first.equals("A");`, `System.out.println(startsWithA("Apple"));`,
  'substring returns a new String object, so == is false.'),
L('eq', 3, 'Two tags with the same name should count as equal in collections.', `static class Tag {
  String name;
  Tag(String n) { name = n; }
  public boolean equals(Tag t) {
    return t != null && name.equals(t.name);
  }
  public int hashCode() { return name.hashCode(); }
}`, 4, `  public boolean equals(Object o) { Tag t = (Tag) o;`, `System.out.println(List.of(new Tag("a")).contains(new Tag("a")));`,
  'equals(Tag) overloads instead of overriding equals(Object), so collections never call it.'),
L('eq', 2, 'isThird(1 - 2.0 / 3) should be true.', `static boolean isThird(double x) {
  // equal to 1/3, allowing for rounding
  if (Double.isNaN(x)) return false;
  return x == 1.0 / 3;
}`, 4, `  return Math.abs(x - 1.0 / 3) < 1e-9;`, `System.out.println(isThird(1 - 2.0 / 3));`,
  'Doubles carry rounding error. Compare them with a small tolerance, not ==.'),
L('eq', 1, 'isOslo("OSLO") should be true.', `static boolean isOslo(String city) {
  // the input may be in any case
  if (city == null) return false;
  return city.equals("Oslo");
}`, 4, `  return city.equalsIgnoreCase("Oslo");`, `System.out.println(isOslo("OSLO"));`,
  'equals is case-sensitive. Use equalsIgnoreCase.'),
L('eq', 2, 'sameAmount(2.0, 2.00) should be true.', `static boolean sameAmount(BigDecimal a, BigDecimal b) {
  // 2.0 and 2.00 are the same amount
  if (a == b) return true;
  return a.equals(b);
}`, 4, `  return a.compareTo(b) == 0;`, `System.out.println(sameAmount(new BigDecimal("2.0"), new BigDecimal("2.00")));`,
  'BigDecimal.equals also compares the scale, so 2.0 and 2.00 differ. compareTo doesn\'t.'),
L('eq', 2, 'countA("banana") should be 3.', `static int countA(String s) {
  int n = 0;
  for (char c : s.toCharArray()) {
    if (String.valueOf(c) == "a") n++;
  }
  return n;
}`, 4, `    if (c == 'a') n++;`, `System.out.println(countA("banana"));`,
  'String.valueOf creates a new String each time, so == is never true. Compare chars with ==.'),
L('eq', 1, 'status("done") should return "closed".', `static String status(String s) {
  String done = "DONE";
  if (s.toUpperCase() != done) {
    return "open";
  }
  return "closed";
}`, 3, `  if (!s.toUpperCase().equals(done)) {`, `System.out.println(status("done"));`,
  'toUpperCase builds a new String, so != is true even for the same text.'),
O('eq', 1, `String a = "hello";
String b = "hello";
String c = new String("hello");
System.out.println(a == b);
System.out.println(a == c);`, 'true\nfalse', ['true\ntrue', 'true\nfalse', 'false\nfalse', 'false\ntrue'],
  'Identical literals share one object; new String makes a separate one.'),
O('eq', 1, `// two separate objects
String a = new String("hi");
String b = new String("hi");
System.out.println(a == b);
System.out.println(a.equals(b));`, 'false\ntrue', ['true\ntrue', 'false\ntrue', 'false\nfalse', 'true\nfalse'],
  'Two new objects are different references, but they hold equal text.'),
O('eq', 2, `// small and slightly bigger numbers
Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);
System.out.println(c == d);`, 'true\nfalse', ['true\ntrue', 'true\nfalse', 'false\nfalse', 'false\ntrue'],
  'Integer caches -128 to 127, so only small values share objects.'),
O('eq', 2, `String s = "fly";
String t = "fl" + "y";
String u = "fl";
String v = u + "y";
System.out.println((s == t) + " " + (s == v));`, 'true false', ['true true', 'true false', 'false false', 'false true'],
  '"fl" + "y" is joined at compile time; u + "y" is built at runtime.'),
O('eq', 3, `String u = "fl";
String v = (u + "y").intern();
String w = u + "y";
System.out.println(v == "fly");
System.out.println(w == "fly");`, 'true\nfalse', ['true\ntrue', 'true\nfalse', 'false\nfalse', 'false\ntrue'],
  'intern() returns the shared copy of the text; w is still a new object.'),
O('eq', 2, `// same number, different types
Long a = 10L;
Integer b = 10;
System.out.println(a.equals(b));
System.out.println(a == 10);`, 'false\ntrue', ['true\ntrue', 'false\ntrue', 'false\nfalse', 'true\nfalse'],
  'Long.equals needs another Long. a == 10 unboxes and compares the numbers.'),
O('eq', 2, `// same contents
int[] a = {1, 2};
int[] b = {1, 2};
System.out.println(a.equals(b));
System.out.println(Arrays.equals(a, b));`, 'false\ntrue', ['true\ntrue', 'false\ntrue', 'false\nfalse', 'true\nfalse'],
  'Arrays use the default equals (same object). Arrays.equals compares contents.'),
O('eq', 1, `StringBuilder a = new StringBuilder("x");
StringBuilder b = a;
b.append("y");
System.out.println(a == b);
System.out.println(a);`, 'true\nxy', ['true\nxy', 'false\nx', 'false\nxy', 'true\nx'],
  'b points to the same builder, so the change shows through a.'),
O('eq', 2, `// 1000 is outside the Integer cache
List<Integer> xs = new ArrayList<>(List.of(1000, 2000));
Integer x = 1000;
System.out.println(xs.contains(x));
System.out.println(xs.get(0) == x);`, 'true\nfalse', ['true\ntrue', 'true\nfalse', 'false\nfalse', 'false\ntrue'],
  'contains uses equals. == compares the two Integer objects, which differ above 127.'),
O('eq', 3, `// 0.1 three times
double x = 0.1 * 3;
double y = 0.3;
System.out.println(x == y);
System.out.println(Double.compare(x, y) > 0);`, 'false\ntrue', ['true\nfalse', 'false\ntrue', 'false\nfalse', 'true\ntrue'],
  '0.1 * 3 is slightly above 0.3, so == is false.'),
O('eq', 3, `// not a number
double nan = 0.0 / 0.0;
System.out.println(nan == nan);
Double boxed = nan;
System.out.println(boxed.equals(boxed));`, 'false\ntrue', ['true\ntrue', 'false\ntrue', 'false\nfalse', AE],
  'NaN is never == to anything, but Double.equals treats NaN as equal to itself.'),
O('eq', 2, `// different case
String a = "Java";
String b = "java";
System.out.println(a.equals(b));
System.out.println(a.equalsIgnoreCase(b));`, 'false\ntrue', ['true\ntrue', 'false\ntrue', 'false\nfalse', 'true\nfalse'],
  'equals is case-sensitive.'),
O('eq', 3, `// one and two decimals
BigDecimal a = new BigDecimal("1.0");
BigDecimal b = new BigDecimal("1.00");
System.out.println(a.equals(b));
System.out.println(a.compareTo(b));`, 'false\n0', ['true\n0', 'false\n0', 'false\n-1', 'true\n1'],
  'equals also checks the scale; compareTo only the value.'),
O('eq', 2, `// a char and a one-letter String
char c = 'a';
String s = "a";
System.out.println(s.equals(c));
System.out.println(s.charAt(0) == c);`, 'false\ntrue', ['true\ntrue', 'false\ntrue', 'false\nfalse', 'does not compile'],
  'String.equals(Character) is false: a char is not a String.'),
O('eq', 3, `enum Seat { WINDOW, AISLE }
public static void main(String[] a) {
  Seat s = Seat.valueOf("WINDOW");
  System.out.println(s == Seat.WINDOW);
  System.out.println(s.equals(Seat.WINDOW));
}`, 'true\ntrue', ['true\ntrue', 'false\ntrue', 'true\nfalse', 'throws IllegalArgumentException'],
  'Each enum constant exists exactly once, so == is safe for enums.'),

/* ============ MODIFYING A LIST WHILE LOOPING ============ */
L('cme', 1, 'removeEmpty() should remove every empty string.', `static void removeEmpty(List<String> xs) {
  for (String s : xs) {
    if (s.isEmpty()) {
      xs.remove(s);
    }
  }
}`, [4, 2], `  for (String s : new ArrayList<>(xs)) {`, `List<String> xs = new ArrayList<>(List.of("a", "", "b", "c")); removeEmpty(xs); System.out.println(xs);`,
  'Removing from a list inside a for-each over it throws ConcurrentModificationException. Use removeIf or an Iterator.', 2),
L('cme', 1, 'dropNegatives() should remove the negative numbers.', `static void dropNegatives(List<Integer> xs) {
  Iterator<Integer> it = xs.iterator();
  while (it.hasNext()) {
    Integer x = it.next();
    if (x < 0) xs.remove(x);
  }
}`, 5, `    if (x < 0) it.remove();`, `List<Integer> xs = new ArrayList<>(List.of(-1, 2, 3)); dropNegatives(xs); System.out.println(xs);`,
  'Remove through the iterator with it.remove(), not through the list.'),
L('cme', 2, 'removeShort() should remove every string shorter than 3.', `static void removeShort(List<String> xs) {
  for (int i = 0; i < xs.size(); i++) {
    if (xs.get(i).length() < 3) {
      xs.remove(i);
    }
  }
}`, [4, 2], `  for (int i = xs.size() - 1; i >= 0; i--) {`, `List<String> xs = new ArrayList<>(List.of("a", "b", "long")); removeShort(xs); System.out.println(xs);`,
  'After remove(i) the next item shifts into slot i and gets skipped. Loop backwards.', 2),
L('cme', 2, 'addDoubles() should append x * 2 for every x above 10.', `static void addDoubles(List<Integer> xs) {
  for (Integer x : xs) {
    if (x > 10) {
      xs.add(x * 2);
    }
  }
}`, [4, 2], `  for (Integer x : new ArrayList<>(xs)) {`, `List<Integer> xs = new ArrayList<>(List.of(5, 20)); addDoubles(xs); System.out.println(xs);`,
  'Adding to a list during a for-each over it throws ConcurrentModificationException. Loop over a copy.', 2),
L('cme', 2, 'dropZeros() should remove every entry whose value is 0.', `static void dropZeros(Map<String, Integer> m) {
  for (String k : m.keySet()) {
    if (m.get(k) == 0) {
      m.remove(k);
    }
  }
}`, [4, 2], `  for (String k : new ArrayList<>(m.keySet())) {`, `Map<String, Integer> m = new LinkedHashMap<>(); m.put("a", 0); m.put("b", 1); m.put("c", 0); dropZeros(m); System.out.println(m);`,
  'Changing a map while looping over its keys throws. Use m.values().removeIf(v -> v == 0).', 2),
L('cme', 1, 'removeDone() should remove every task that starts with "x ".', `static void removeDone(List<String> tasks) {
  // remove every task that starts with "x "
  if (tasks.isEmpty()) return;
  for (String t : tasks) if (t.startsWith("x ")) tasks.remove(t);
}`, 4, `  tasks.removeIf(t -> t.startsWith("x "));`, `List<String> t = new ArrayList<>(List.of("x a", "b", "x c")); removeDone(t); System.out.println(t);`,
  'Removing inside a for-each throws. removeIf does the same job safely.'),
L('cme', 2, 'tagAll() should add a copy of each item with "!" after it.', `static void tagAll(List<String> xs) {
  // adds a tagged copy of each item
  if (xs.isEmpty()) return;
  xs.forEach(x -> xs.add(x + "!"));
}`, 4, `  new ArrayList<>(xs).forEach(x -> xs.add(x + "!"));`, `List<String> xs = new ArrayList<>(List.of("a")); tagAll(xs); System.out.println(xs);`,
  'List.forEach throws ConcurrentModificationException if the list changes during the loop.'),
L('cme', 3, 'firstTwoSum() should add the first two values.', `static int firstTwoSum(List<Integer> xs) {
  List<Integer> head = xs.subList(0, 2);
  xs.add(0);
  return head.get(0) + head.get(1);
}`, [2, 3], `  List<Integer> head = new ArrayList<>(xs.subList(0, 2));`, `System.out.println(firstTwoSum(new ArrayList<>(List.of(1, 2, 3))));`,
  'subList is a view. Changing the original list afterwards breaks it, so copy it first.'),
L('cme', 2, 'removeFirstEmpty() should remove only the first empty string.', `static void removeFirstEmpty(List<String> xs) {
  for (String s : xs) {
    if (s.isEmpty()) {
      xs.remove(s);
    }
  }
}`, 4, `      xs.remove(s); break;`, `List<String> xs = new ArrayList<>(List.of("", "a", "")); removeFirstEmpty(xs); System.out.println(xs);`,
  'The loop keeps going after the removal and throws. break straight after removing.'),
L('cme', 2, 'removeZeros() should remove every 0, even next to each other.', `static void removeZeros(List<Integer> xs) {
  for (int i = 0; i < xs.size(); i++) {
    if (xs.get(i) == 0) {
      xs.remove(i);
    }
  }
}`, [4, 2], `      xs.remove(i--);`, `List<Integer> xs = new ArrayList<>(List.of(0, 0, 1)); removeZeros(xs); System.out.println(xs);`,
  'Items shift left after remove(i), so the zero right after is skipped. Step i back.'),
L('cme', 3, 'prune() should remove every string longer than 3.', `static void prune(Set<String> s) {
  for (String x : s) {
    if (x.length() > 3) s.remove(x);
  }
}`, [3, 2], `  for (String x : new ArrayList<>(s)) {`, `Set<String> s = new LinkedHashSet<>(List.of("long", "a", "b")); prune(s); System.out.println(s);`,
  'Sets also throw ConcurrentModificationException when changed inside a for-each.', 2),
L('cme', 2, 'withoutBlanks() should return a new list and leave xs unchanged.', `static List<String> withoutBlanks(List<String> xs) {
  List<String> out = xs;
  out.removeIf(String::isBlank);
  return out;
}`, 2, `  List<String> out = new ArrayList<>(xs);`, `List<String> xs = new ArrayList<>(List.of("a", " ")); withoutBlanks(xs); System.out.println(xs.size());`,
  'out is the same list as xs, so removeIf changes the caller\'s list too.'),
L('cme', 3, 'addGreeting() should return a copy of xs with "hello" added.', `static List<String> addGreeting(List<String> xs) {
  List<String> out = List.copyOf(xs);
  out.add("hello");
  return out;
}`, 2, `  List<String> out = new ArrayList<>(xs);`, `System.out.println(addGreeting(List.of("a")));`,
  'List.copyOf returns an unmodifiable list, so add() throws.'),
L('cme', 2, 'withZero() should return the values plus a 0 at the end.', `static List<Integer> withZero(Integer[] arr) {
  List<Integer> xs = Arrays.asList(arr);
  xs.add(0);
  return xs;
}`, 2, `  List<Integer> xs = new ArrayList<>(Arrays.asList(arr));`, `System.out.println(withZero(new Integer[]{1, 2}));`,
  'Arrays.asList has a fixed size, so add() throws.'),
L('cme', 3, 'addTotals() should add a doubled entry for every key.', `static void addTotals(Map<String, Integer> m) {
  for (String k : m.keySet()) {
    m.put(k + "_x2", m.get(k) * 2);
  }
}`, [3, 2], `  for (String k : new ArrayList<>(m.keySet())) {`, `Map<String, Integer> m = new LinkedHashMap<>(); m.put("a", 1); m.put("b", 2); addTotals(m); System.out.println(m);`,
  'Putting new keys into a map while looping over it throws ConcurrentModificationException.', 2),
O('cme', 1, `List<String> xs = new ArrayList<>(List.of("a", "b", "c"));
for (String s : xs) {
  if (s.equals("a")) xs.remove(s);
}
System.out.println(xs);`, CME, ['[b, c]', '[a, b, c]', CME, '[c]'],
  'Removing from the list inside its own for-each throws.'),
O('cme', 3, `List<String> xs = new ArrayList<>(List.of("a", "b", "c"));
for (String s : xs) {
  if (s.equals("b")) xs.remove(s);
}
System.out.println(xs);`, '[a, c]', ['[a, c]', CME, '[a, b, c]', '[c]'],
  'Removing the second-to-last item makes hasNext() false, so the check never runs. Lucky, not safe.'),
O('cme', 1, `List<Integer> xs = new ArrayList<>(List.of(1, 2, 3, 4));
xs.removeIf(x -> x % 2 == 0);
System.out.println(xs);
xs.add(5);
System.out.println(xs.size());`, '[1, 3]\n3', ['[1, 3]\n3', '[2, 4]\n3', CME, '[1, 3]\n2'],
  'removeIf safely removes the even numbers.'),
O('cme', 2, `// index or value?
List<Integer> xs = new ArrayList<>(List.of(5, 6, 7));
xs.remove(1);
xs.remove(Integer.valueOf(7));
System.out.println(xs);`, '[5]', ['[5]', '[6]', '[5, 6]', 'throws IndexOutOfBoundsException'],
  'remove(1) removes the item at index 1. remove(Integer) removes by value.'),
O('cme', 2, `List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
for (int i = 0; i < xs.size(); i++) {
  xs.remove(i);
}
System.out.println(xs);`, '[2]', ['[]', '[2]', '[3]', CME],
  'Each removal shifts items left, so every other item is skipped.'),
O('cme', 2, `List<String> xs = new ArrayList<>(List.of("a", "b"));
Iterator<String> it = xs.iterator();
while (it.hasNext()) {
  if (it.next().equals("a")) it.remove();
}
System.out.println(xs);`, '[b]', ['[b]', '[a, b]', CME, '[a]'],
  'it.remove() is the safe way to remove while iterating.'),
O('cme', 3, `// a view of the first two
List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
List<Integer> view = xs.subList(0, 2);
view.clear();
System.out.println(xs);`, '[3]', ['[1, 2, 3]', '[3]', '[]', CME],
  'subList is a view, so clearing it removes those items from xs.'),
O('cme', 2, `// fixed size, but not read-only
List<Integer> xs = Arrays.asList(3, 1, 2);
Collections.sort(xs);
xs.set(0, 9);
System.out.println(xs);`, '[9, 2, 3]', ['[9, 2, 3]', UOE, '[9, 1, 2]', '[3, 1, 2]'],
  'Arrays.asList can\'t grow or shrink, but set() and sort() work.'),
O('cme', 2, `// a copy
List<Integer> xs = List.of(3, 1, 2);
List<Integer> ys = new ArrayList<>(xs);
ys.add(4);
System.out.println(xs.size() + " " + ys.size());`, '3 4', ['4 4', '3 4', UOE, '3 3'],
  'ys is a separate copy, so xs is unchanged.'),
O('cme', 3, `// List.of makes an unmodifiable list
List<Integer> xs = List.of(3, 1, 2);
List<Integer> ys = xs;
Collections.sort(ys);
System.out.println(xs);`, UOE, ['[1, 2, 3]', '[3, 1, 2]', UOE, CME],
  'Lists from List.of can\'t be changed, and sorting changes them.'),
O('cme', 3, `// safe ways to change a map
Map<String, Integer> m = new HashMap<>(Map.of("a", 1, "b", 2));
m.entrySet().removeIf(e -> e.getValue() > 1);
m.replaceAll((k, v) -> v * 10);
System.out.println(m);`, '{a=10}', ['{a=10}', '{a=1}', '{b=20}', CME],
  'removeIf and replaceAll change a map safely.'),
O('cme', 2, `List<String> xs = new ArrayList<>(List.of("x"));
for (int i = 0; i < 3; i++) {
  xs.add(xs.get(i) + i);
}
System.out.println(xs);`, '[x, x0, x01, x012]', ['[x, x0, x01, x012]', CME, '[x, x0, x1, x2]', '[x0, x1, x2]'],
  'An index loop can safely add, and each new item is read in the next round.'),
O('cme', 1, `List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
int total = 0;
for (int x : xs) total += x;
xs.add(total);
System.out.println(xs);`, '[1, 2, 3, 6]', ['[1, 2, 3, 6]', CME, '[6]', '[1, 2, 3]'],
  'The add happens after the loop has finished, so it\'s safe.'),
O('cme', 3, `List<Integer> xs = new ArrayList<>(List.of(1, 2, 3));
ListIterator<Integer> it = xs.listIterator();
while (it.hasNext()) {
  int x = it.next();
  if (x == 2) it.add(20);
}
System.out.println(xs);`, '[1, 2, 20, 3]', ['[1, 2, 20, 3]', CME, '[1, 20, 2, 3]', '[1, 2, 3, 20]'],
  'ListIterator.add inserts right after the current item without breaking the loop.'),
O('cme', 2, `// a sorted set
Set<Integer> s = new TreeSet<>(List.of(3, 1, 2));
s.removeIf(x -> x < 2);
for (int x : s) System.out.print(x);
System.out.println();`, '23', ['23', '32', '123', CME],
  'removeIf removes the 1, and a TreeSet iterates in sorted order.')
];

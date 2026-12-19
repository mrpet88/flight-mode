// Builds data/bugs.json from tools/bugs.src.cjs and checks every snippet with a real JDK.
//   out:  the real stdout (or "throws X") must equal the declared answer, and the answer must be one of the options.
//   line: the buggy and fixed versions must print different things for the hidden harness.
// Usage: node tools/build-bugs.cjs <work dir>
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const src = require('./bugs.src.cjs');
const work = path.resolve(process.argv[2] || 'bugs-work');
fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true });

const HEAD = 'import java.util.*;\nimport java.math.*;\n';
const wrapOut = (name, code) => /void main\s*\(/.test(code)
  ? `${HEAD}public class ${name} {\n${code}\n}\n`
  : `${HEAD}public class ${name} {\npublic static void main(String[] args) throws Exception {\n${code}\n}\n}\n`;
const wrapLine = (name, code, t) => `${HEAD}public class ${name} {\n${code}\npublic static void main(String[] args) throws Exception {\n${t}\n}\n}\n`;

const problems = [], files = [];
src.forEach((q, i) => {
  const lines = q.code.split('\n');
  if (lines.length < 5 || lines.length > 15) problems.push(`#${i} has ${lines.length} lines`);
  if (q.k === 'out') {
    if (!q.opts.includes(q.ans)) problems.push(`#${i} answer is not among the options`);
    if (new Set(q.opts).size !== q.opts.length) problems.push(`#${i} has duplicate options`);
    files.push([`Q${i}`, wrapOut(`Q${i}`, q.code)]);
  } else {
    const fl = q.fixLine || q.bug[0];
    if (fl < 1 || fl > lines.length) problems.push(`#${i} fix line out of range`);
    q.bug.forEach(b => { if (b < 1 || b > lines.length) problems.push(`#${i} bug line ${b} out of range`); });
    const fixed = lines.slice(); fixed[fl - 1] = q.fix;
    files.push([`Q${i}`, wrapLine(`Q${i}`, q.code, q.t)], [`Q${i}F`, wrapLine(`Q${i}F`, fixed.join('\n'), q.t)]);
  }
});

const RUNNER = `import java.io.*;
import java.util.*;
public class Runner {
  public static void main(String[] names) throws Exception {
    PrintStream real = System.out;
    for (String n : names) {
      ByteArrayOutputStream buf = new ByteArrayOutputStream();
      PrintStream ps = new PrintStream(buf, true, "UTF-8");
      String[] res = new String[1];
      Thread th = new Thread(() -> {
        try {
          Class.forName(n).getMethod("main", String[].class).invoke(null, (Object) new String[0]);
          res[0] = null;
        } catch (java.lang.reflect.InvocationTargetException e) {
          res[0] = "throws " + e.getCause().getClass().getSimpleName();
        } catch (Throwable e) { res[0] = "runner error " + e; }
      });
      System.setOut(ps);
      th.setDaemon(true); th.start(); th.join(3000);
      System.setOut(real);
      String out = th.isAlive() ? "timeout" : res[0] != null ? res[0] + (buf.size() > 0 ? " AFTER " + buf.toString("UTF-8") : "") : buf.toString("UTF-8");
      real.println(n + "\\t" + Base64.getEncoder().encodeToString(out.getBytes("UTF-8")));
    }
    System.exit(0);
  }
}
`;
for (const [n, s] of files) fs.writeFileSync(path.join(work, n + '.java'), s);
fs.writeFileSync(path.join(work, 'Runner.java'), RUNNER);
try {
  execFileSync('javac', ['-nowarn', '-encoding', 'UTF-8', '-d', work, ...files.map(f => path.join(work, f[0] + '.java')), path.join(work, 'Runner.java')], { stdio: 'pipe' });
} catch (e) { console.error(String(e.stderr)); process.exit(1); }
const raw = execFileSync('java', ['-cp', work, 'Runner', ...files.map(f => f[0])], { encoding: 'utf8', maxBuffer: 1 << 24 });
const got = {};
raw.trim().split(/\r?\n/).forEach(l => { const [n, b] = l.split('\t'); got[n] = Buffer.from(b, 'base64').toString('utf8'); });
const norm = s => s.replace(/\r/g, '').split('\n').map(x => x.replace(/\s+$/, '')).join('\n').trim();

const out = [];
src.forEach((q, i) => {
  if (q.k === 'out') {
    const real = norm(got[`Q${i}`]);
    if (real !== q.ans) problems.push(`#${i} (${q.c}) prints ${JSON.stringify(real)}, declared ${JSON.stringify(q.ans)}`);
    out.push({ k: 'out', c: q.c, l: q.l, code: q.code, ans: q.ans, opts: q.opts, why: q.why });
  } else {
    const a = norm(got[`Q${i}`]), b = norm(got[`Q${i}F`]);
    if (a === b) problems.push(`#${i} (${q.c}) buggy and fixed both print ${JSON.stringify(a)}`);
    if (/^throws|timeout|runner/.test(b)) problems.push(`#${i} (${q.c}) fixed version ${b}`);
    out.push({ k: 'line', c: q.c, l: q.l, g: q.g, code: q.code, bug: q.bug, fix: q.fix.trim(), why: q.why });
  }
});

const count = (f) => out.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {});
console.log('snippets', out.length, count(q => q.c), count(q => q.k), count(q => 'L' + q.l));
if (problems.length) { console.log('PROBLEMS\n' + problems.join('\n')); process.exit(1); }
fs.writeFileSync(path.join(__dirname, '..', 'data', 'bugs.json'), JSON.stringify(out));
console.log('wrote data/bugs.json', fs.statSync(path.join(__dirname, '..', 'data', 'bugs.json')).size, 'bytes');

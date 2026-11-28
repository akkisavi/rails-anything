// PortPilot JavaScript/TypeScript adapter (Node >= 22, TypeScript via built-in type stripping).
//
// Runs INSIDE the sandbox only. One JSON request on stdin, JSON lines on stdout:
//   analyze - imports each module (top-level code runs here, inside the sandbox) and inspects
//             its exported functions: params, source, throw sites, calls, side-effect hints
//   record  - calls an exported function per case (twice), captures behaviour
//   bench   - times each case over N iterations inside this process
// Protocol: docs/ADDING_A_LANGUAGE.md. Values use the shared tagged encoding.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const SRC = process.env.PORTPILOT_SRC || '/work/src';
const realWrite = process.stdout.write.bind(process.stdout);
const emit = (event, data = {}) => realWrite(JSON.stringify({ ...data, event }) + '\n');

// ------------------------------------------------------------------ value codec
function encode(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'boolean' || typeof v === 'string') return v;
  if (typeof v === 'bigint') return Number.isSafeInteger(Number(v)) ? Number(v) : { $repr: v.toString() + 'n' };
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return { $float: 'nan' };
    if (v === Infinity) return { $float: 'inf' };
    if (v === -Infinity) return { $float: '-inf' };
    if (Object.is(v, -0)) return { $float: '-0.0' };
    if (Number.isInteger(v) && !Number.isSafeInteger(v)) return { $float: String(v) }; // a double, not an exact integer
    return v; // JS has one number type: integral values encode as ints, others as floats
  }
  if (Array.isArray(v)) return v.map(encode);
  if (v instanceof Set) return { $set: [...v].map(encode).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))) };
  if (v instanceof Map) return Object.fromEntries([...v].map(([k, x]) => [String(k), encode(x)]));
  if (v instanceof Date) return { $repr: 'Date(' + v.toISOString() + ')' };
  if (Buffer.isBuffer(v) || v instanceof Uint8Array) return { $bytes: Buffer.from(v).toString('base64') };
  if (typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]));
  return { $repr: String(v).slice(0, 200) };
}
function decode(v) {
  if (Array.isArray(v)) return v.map(decode);
  if (v && typeof v === 'object') {
    if ('$float' in v) return { nan: NaN, inf: Infinity, '-inf': -Infinity, '-0.0': -0 }[v.$float] ?? Number(v.$float);
    if ('$bytes' in v) return Buffer.from(v.$bytes, 'base64');
    if ('$set' in v) return new Set(v.$set.map(decode));
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, decode(x)]));
  }
  return v;
}

// ------------------------------------------------------------------ module loading
const EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.mts']);
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', '.next', 'vendor']);
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.isSymbolicLink()) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name) && !e.name.startsWith('.')) walk(full, out); }
    else if (EXTS.has(path.extname(e.name)) && !/\.(test|spec|d)\.[cm]?[jt]s$/.test(e.name)) out.push(full);
  }
  return out;
}
function insideSrc(file) {
  const real = fs.realpathSync(path.resolve(SRC, file));
  if (!real.startsWith(fs.realpathSync(SRC) + path.sep)) throw new Error('module_file escapes the source root');
  return real;
}
// TypeScript: transpile the whole source tree once into a /tmp mirror (types removed, inline
// source maps so stack traces and throw lines point at the original .ts lines), then import from there.
let tsMirror = null;
async function mirrorFor(file) {
  if (!/\.m?ts$/.test(file)) return file;
  if (!tsMirror) {
    // Resolved like any dependency: this folder's node_modules in development, the package's when installed.
    const ts = createRequire(import.meta.url)('typescript');
    tsMirror = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-ts-'));
    fs.writeFileSync(path.join(tsMirror, 'package.json'), '{"type":"module"}');
    for (const src of walk(SRC)) {
      const rel = path.relative(SRC, src);
      const out = path.join(tsMirror, rel.replace(/\.m?ts$/, '.js'));
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const code = fs.readFileSync(src, 'utf8');
      const js = /\.m?ts$/.test(src)
        ? ts.transpileModule(code, { fileName: src, compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, inlineSourceMap: true, inlineSources: true, rewriteRelativeImportExtensions: true } }).outputText
        : code;
      fs.writeFileSync(out, js);
    }
  }
  return path.join(tsMirror, path.relative(SRC, file).replace(/\.m?ts$/, '.js'));
}
async function loadModule(file) {
  file = await mirrorFor(file);
  const silent = () => true;
  const restore = { log: console.log, warn: console.warn, error: console.error, info: console.info, w: process.stdout.write };
  console.log = console.warn = console.error = console.info = () => {}; process.stdout.write = silent;
  try {
    const mod = await import(pathToFileURL(file).href);
    const ns = {};
    if (mod.default && typeof mod.default === 'object') Object.assign(ns, mod.default);   // CommonJS module.exports
    for (const [k, v] of Object.entries(mod)) if (k !== 'default') ns[k] = v;
    if (typeof mod.default === 'function' && !ns[mod.default.name || 'default']) ns[mod.default.name || 'default'] = mod.default;
    return ns;
  } finally {
    Object.assign(console, { log: restore.log, warn: restore.warn, error: restore.error, info: restore.info });
    process.stdout.write = restore.w;
  }
}

// ------------------------------------------------------------------ analyze
const EFFECTS = [
  ['filesystem', /\bfs\.|\bwriteFile|\breadFile|\bmkdir|\bunlink\(/],
  ['network', /\bfetch\(|\bhttps?\.(request|get)\(|\baxios\b|\bnew WebSocket\(|\bnet\.connect/],
  ['database', /\b(prisma|knex|sequelize|mongoose|pg|mysql2?)\./],
  ['process', /\bchild_process\b|\bexecSync\(|\bspawn\(|\bexec\(/],
  ['stdout', /\bconsole\.(log|info|warn|error)\(|process\.stdout\.write/],
  ['nondeterminism', /\bDate\.now\(|\bnew Date\(\)|\bMath\.random\(|\bcrypto\.random/],
  ['environment', /\bprocess\.env\b/],
];
function paramsOf(fnSource) {
  const m = fnSource.match(/^[^(]*\(([^)]*)\)/s) || fnSource.match(/^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>/);
  if (!m) return [];
  const list = m[1].split(',').map(p => p.trim()).filter(Boolean);
  return list.map(p => {
    const rest = p.startsWith('...');
    const [left, def] = p.replace(/^\.\.\./, '').split('=').map(s => s.trim());
    const [name, ann] = left.split(':').map(s => s && s.trim());
    return { name: name.replace(/\?$/, ''), annotation: ann || null, default: def ?? null, kind: rest ? 'varargs' : 'positional' };
  });
}
function analyze() {
  const files = walk(SRC);
  emit('log', { message: `found ${files.length} JS/TS files` });
  return (async () => {
    for (const full of files) {
      const rel = path.relative(SRC, full).split(path.sep).join('/');
      const raw = fs.readFileSync(full, 'utf8');
      const isTs = /\.m?ts$/.test(full);
      const imports = [...raw.matchAll(/(?:import\s[^'"]*from\s*|require\()\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
      const external = [...new Set(imports.filter(i => !i.startsWith('.') && !i.startsWith('node:')).map(i => i.startsWith('@') ? i.split('/').slice(0, 2).join('/') : i.split('/')[0]))];
      emit('file', { path: rel, module: rel.replace(/\.[cm]?[jt]s$/, '').replace(/\//g, '.'), loc: raw.split('\n').length, imports: [...new Set(imports)], external, classes: [], digest: 'sha256:' + crypto.createHash('sha256').update(raw).digest('hex') });
      let ns;
      try { ns = await loadModule(full); } catch (e) { emit('log', { message: `${rel}: could not import (${e.name}: ${e.message})` }); continue; }
      const names = Object.keys(ns).filter(k => typeof ns[k] === 'function' && !/^class\s/.test(Function.prototype.toString.call(ns[k])));
      for (const name of names) {
        const compiled = Function.prototype.toString.call(ns[name]);
        // Prefer the original (typed) text from the file; fall back to the compiled function text.
        const head = compiled.slice(0, compiled.indexOf('{') > 0 ? compiled.indexOf('{') : 40).split('(')[0].trim();
        const startIdx = locate(raw, name, isTs);
        const original = startIdx >= 0 ? sliceFunction(raw, startIdx) : compiled;
        const lineStart = startIdx >= 0 ? raw.slice(0, startIdx).split('\n').length : null;
        const lineEnd = lineStart ? lineStart + original.split('\n').length - 1 : null;
        const body = original;
        const calls = [...new Set([...body.matchAll(/([A-Za-z_$][\w$.]*)\s*\(/g)].map(m => m[1]).filter(c => !['if', 'for', 'while', 'switch', 'catch', 'function', 'return', name].includes(c)))].sort();
        const effects = EFFECTS.filter(([, re]) => re.test(body)).map(([k]) => k);
        const throwLines = [];
        if (lineStart) body.split('\n').forEach((l, i) => { if (/\bthrow\b/.test(l)) throwLines.push(lineStart + i); });
        const complexity = 1 + (body.match(/\b(if|for|while|case|catch)\b|\?\s|&&|\|\|/g) || []).length;
        const depth = (body.match(/\b(for|while)\b[^{]*\{[^}]*\b(for|while)\b/s) ? 2 : 1);
        emit('unit', {
          file: rel, module: rel.replace(/\.[cm]?[jt]s$/, '').replace(/\//g, '.'), name, owner: null,
          qualified_name: `${rel.replace(/\.[cm]?[jt]s$/, '').replace(/\//g, '.')}.${name}`, kind: 'function',
          is_async: /^async\b/.test(head) || /^\s*export\s+async/.test(original), line_start: lineStart, line_end: lineEnd,
          params: paramsOf(original.replace(/^\s*export\s+(default\s+)?/, '').replace(/^(async\s+)?function\s*\*?\s*[\w$]*/, '')),
          returns: (original.match(/\)\s*:\s*([^{=]+?)\s*(\{|=>)/) || [])[1] || null, docstring: docComment(raw, startIdx),
          source: original, digest: 'sha256:' + crypto.createHash('sha256').update(original).digest('hex'),
          calls, internal_deps: calls.filter(c => names.includes(c) && c !== name), side_effects: effects,
          complexity, loop_depth: depth, perf_hints: depth >= 2 ? [`nested loops (depth ${depth}): possible O(n^${depth}) path - static hint, not measured`] : [],
          raise_lines: throwLines, loc: original.split('\n').length,
        });
      }
    }
    emit('done');
  })();
}
function locate(raw, name, isTs) {
  const pats = [new RegExp(`(^|\\n)[ \\t]*(export\\s+)?(async\\s+)?function\\s*\\*?\\s*${name}\\s*[(<]`), new RegExp(`(^|\\n)[ \\t]*(export\\s+)?(const|let|var)\\s+${name}\\s*(:[^=]+)?=`),
    new RegExp(`(^|\\n)[ \\t]*(exports|module\\.exports)\\.${name}\\s*=`)];
  for (const p of pats) { const m = p.exec(raw); if (m) return m.index + (m[1] ? m[1].length : 0); }
  return -1;
}
function sliceFunction(raw, start) {
  const open = raw.indexOf('{', start); const arrow = raw.indexOf('=>', start);
  // Arrow with an expression body (no block right after =>): the function ends at the line end.
  if (open < 0 || (arrow >= 0 && arrow < open && raw.slice(arrow + 2, open).trim() !== '')) {
    const end = raw.indexOf('\n', arrow >= 0 ? arrow : start);
    return raw.slice(start, end < 0 ? raw.length : end).trimEnd();
  }
  let depth = 0; let i = open; let q = null;
  for (; i < raw.length; i++) {
    const c = raw[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) break;
  }
  return raw.slice(start, i + 1);
}
function docComment(raw, start) {
  if (start <= 0) return null;
  const before = raw.slice(0, start);
  const open = before.lastIndexOf('/**');
  const close = before.lastIndexOf('*/');
  if (open < 0 || close < open || before.slice(close + 2).trim() !== '') return null;
  return before.slice(open + 3, close).replace(/^\s*\* ?/gm, '').trim();
}

// ------------------------------------------------------------------ input generation
const POOLS = {
  string: ['', ' ', 'a', 'Hello World', '  multiple   spaces  ', 'UPPER lower', 'ünïcödé café', 'emoji 😀 here', '-0', '42', 'x'.repeat(300), '!!!'],
  number: [0, 1, -1, 2, 7, 0.5, -2.25, 255, 2 ** 31 - 1, -(2 ** 31), Number.MAX_SAFE_INTEGER, { $float: 'nan' }, { $float: 'inf' }, { $float: '-0.0' }],
  boolean: [true, false],
  array: [[], [1], [1, 2, 3], [-1.5, 2.5], ['apple', 'avocado', 'banana']],
  matrix: [[], [[1, 250]], [[2, 1999], [1, 5]], [[0, 100]], [[-1, 5]], [[3, 0.5]], [[1, 1], [2, 2], [3, 3]]],
  any: ['', 'a', 0, 1, -1, null, [], [1, 2], { a: 1 }, true],
};
const poolFor = ann => !ann ? POOLS.any : /\[\]\[\]/.test(ann) ? POOLS.matrix : /\[\]|Array/.test(ann) ? POOLS.array : /string/.test(ann) ? POOLS.string : /number|bigint/.test(ann) ? POOLS.number : /boolean/.test(ann) ? POOLS.boolean : POOLS.any;
function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function randomValue(r, ann) {
  const k = !ann ? ['string', 'number', 'any'][Math.floor(r() * 3)] : /\[\]\[\]/.test(ann) ? 'matrix' : /\[\]|Array/.test(ann) ? 'array' : /string/.test(ann) ? 'string' : /number/.test(ann) ? 'number' : /boolean/.test(ann) ? 'boolean' : /\[\]|Array/.test(ann) ? 'array' : 'any';
  if (k === 'string') { const a = 'abcXYZ019 -_.,!é😀\t'; const ch = [...a]; return Array.from({ length: Math.floor(r() * 24) }, () => ch[Math.floor(r() * ch.length)]).join(''); }
  if (k === 'number') return r() < 0.5 ? Math.floor(r() * 21) - 10 : Math.round((r() * 2e6 - 1e6) * 100) / 100;
  if (k === 'boolean') return r() < 0.5;
  if (k === 'matrix') return Array.from({ length: Math.floor(r() * 4) }, () => [Math.floor(r() * 7) - 1, Math.floor(r() * 5000)]);
  if (k === 'array') return Array.from({ length: Math.floor(r() * 6) }, () => Math.floor(r() * 101) - 50);
  return [null, 1, 's'][Math.floor(r() * 3)];
}
function generate(params, count, seed, mode) {
  const r = rng(seed); const seen = new Set(); const out = [];
  const req = params.filter(p => p.kind === 'positional');
  for (let n = 0; out.length < count && n < count * 20; n++) {
    const args = [];
    for (const [i, p] of req.entries()) {
      if (p.default !== null && r() < 0.5) break;
      if (mode === 'fuzz') args.push(randomValue(r, p.annotation));
      else { const pool = poolFor(p.annotation); args.push(i === 0 && out.length < pool.length ? pool[out.length % pool.length] : pool[Math.floor(r() * pool.length)]); }
    }
    const key = JSON.stringify(args);
    if (seen.has(key)) continue;
    seen.add(key); out.push({ args: encode(decode(args)), kwargs: {}, origin: mode === 'fuzz' ? 'fuzz' : 'generated' });
  }
  return out;
}

// ------------------------------------------------------------------ record / bench
function snapshot(root) {
  const out = [];
  (function rec(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) rec(f);
      else if (e.isFile()) { const data = fs.readFileSync(f); out.push({ path: path.relative(root, f).split(path.sep).join('/'), size: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex') }); }
    }
  })(root);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}
function throwLine(err, file) {
  const lines = String(err && err.stack || '').split('\n');
  for (const l of lines) { const m = l.match(/\((?:file:\/\/)?(.*?):(\d+):\d+\)$/) || l.match(/at (?:file:\/\/)?(.*?):(\d+):\d+$/); if (m && m[1].endsWith(path.basename(file))) return Number(m[2]); }
  return null;
}
async function runCase(fn, file, c) {
  const args = decode(c.args || []);
  let out = '', err = '';
  const saved = { log: console.log, info: console.info, warn: console.warn, error: console.error, ow: process.stdout.write, ew: process.stderr.write };
  console.log = console.info = (...a) => { out += a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n'; };
  console.warn = console.error = (...a) => { err += a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n'; };
  process.stdout.write = s => { out += s; return true; }; process.stderr.write = s => { err += s; return true; };
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-case-')); const cwd = process.cwd(); process.chdir(scratch);
  const t0 = process.hrtime.bigint(); let outcome;
  try { outcome = { kind: 'return', value: encode(await fn(...args)) }; }
  catch (e) {
    outcome = { kind: 'raise', type: (e && e.constructor && e.constructor.name) || typeof e, message: String(e && e.message !== undefined ? e.message : e) };
    const line = throwLine(e, file); if (line) outcome.raise_line = line;
  } finally {
    Object.assign(console, { log: saved.log, info: saved.info, warn: saved.warn, error: saved.error });
    process.stdout.write = saved.ow; process.stderr.write = saved.ew;
  }
  const duration_us = Number((process.hrtime.bigint() - t0) / 1000n);
  const effects = snapshot(scratch); process.chdir(cwd); fs.rmSync(scratch, { recursive: true, force: true });
  return { outcome, stdout: out, stderr: err, effects, duration_us };
}
async function target(req) {
  const file = insideSrc(req.module_file);
  const ns = await loadModule(file);
  const fn = ns[req.function];
  if (typeof fn !== 'function') { emit('fatal', { message: `${req.function} is not an exported function of ${req.module_file}` }); process.exit(2); }
  return { fn, file };
}
// Opt-in (req.pin_clock): the clock reads 2026-01-01T00:00:00Z and Math.random restarts from seed 0
// before every run, so time- and random-dependent results are reproducible.
const PIN_MS = 1767225600000;
let rngState = 0;
function reseed() { rngState = 0; }
function pinClock() {
  const RealDate = Date;
  class PinnedDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(PIN_MS); else super(...a); }
    static now() { return PIN_MS; }
  }
  globalThis.Date = PinnedDate;
  Math.random = () => { // mulberry32
    rngState = (rngState + 0x6D2B79F5) | 0;
    let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
async function record(req) {
  const pinned = !!req.pin_clock;
  if (pinned) pinClock();
  const { fn, file } = await target(req);
  const raw = fs.readFileSync(file, 'utf8'); const start = locate(raw, req.function, /ts$/.test(file));
  const params = paramsOf((start >= 0 ? sliceFunction(raw, start) : Function.prototype.toString.call(fn)).replace(/^\s*export\s+(default\s+)?/, '').replace(/^(async\s+)?function\s*\*?\s*[\w$]*/, ''));
  const cases = [...(req.cases || [])];
  const g = req.generate || {};
  if (g.count) cases.push(...generate(params, Number(g.count), Number(g.seed || 0), g.mode || 'edge'));
  emit('log', { message: `recording ${cases.length} cases for ${req.function} (node ${process.versions.node})` });
  emit('plan', { total: cases.length, runtime: `node ${process.versions.node}` });
  const obs = r => JSON.stringify([r.outcome, r.stdout, r.stderr, r.effects]);
  for (const [index, c] of cases.entries()) {
    if (pinned) reseed();
    const first = await runCase(fn, file, c);
    if (pinned) reseed();
    const second = await runCase(fn, file, c);
    emit('case', { index, ref: c.ref ?? null, origin: c.origin || 'manual', args: c.args || [], kwargs: c.kwargs || {}, stable: obs(first) === obs(second), ...first });
  }
  emit('done');
}
async function bench(req) {
  const { fn } = await target(req);
  const iterations = Math.max(1, Math.min(Number(req.iterations || 30), 10000));
  emit('plan', { total: req.cases.length, runtime: `node ${process.versions.node}` });
  const saved = console.log; console.log = () => {};
  for (const c of req.cases) {
    const args = decode(c.args || []); const samples = [];
    for (let i = 0; i < iterations; i++) { const t0 = process.hrtime.bigint(); try { await fn(...args); } catch { /* timed too */ } samples.push(Number(process.hrtime.bigint() - t0)); }
    emit('case', { ref: c.ref ?? null, samples_ns: samples, peak_memory_bytes: null });
  }
  console.log = saved;
  emit('done');
}

let input = '';
process.stdin.setEncoding('utf8');
for await (const chunk of process.stdin) input += chunk;
const req = JSON.parse(input || '{}');
const handlers = { analyze, record, bench };
if (!handlers[req.command]) { emit('fatal', { message: `unknown command ${req.command}` }); process.exit(2); }
await handlers[req.command](req);

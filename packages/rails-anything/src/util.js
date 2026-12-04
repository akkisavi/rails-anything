'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { spawn, spawnSync } = require('node:child_process')

const PKG = path.resolve(__dirname, '..')
const IS_WIN = process.platform === 'win32'

// ------------------------------------------------------------------ args
// parseArgs(['repo', '--json', '-o', 'x', '--', 'cmd']) -> { _: ['repo'], json: true, o: 'x', rest: ['cmd'] }
function parseArgs(argv, booleans = []) {
  const out = { _: [], rest: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--') {
      out.rest = argv.slice(i + 1)
      break
    }
    const m = a.match(/^--?([^=]+)(?:=(.*))?$/)
    if (!m || a === '-') {
      out._.push(a)
      continue
    }
    const key = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    if (m[2] !== undefined) out[key] = m[2]
    else if (booleans.includes(key) || i + 1 >= argv.length || argv[i + 1].startsWith('-')) out[key] = true
    else out[key] = argv[++i]
  }
  return out
}

// ------------------------------------------------------------------ files
const readJSON = (p, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'))
  } catch {
    return fallback
  }
}
const writeJSON = (p, v) => {
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n')
}
const writeFile = (p, text) => {
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, text)
}
const writeIfMissing = (p, text) => {
  if (fs.existsSync(p)) return false
  writeFile(p, text)
  return true
}
const readLines = (p) =>
  fs.existsSync(p)
    ? fs
        .readFileSync(p, 'utf8')
        .split('\n')
        .filter((l) => l.trim())
        .map((l) => JSON.parse(l))
    : []
// Like readLines, but numbers keep their int/float kind ({ $n } values).
const readCases = (p) =>
  fs.existsSync(p)
    ? fs.readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).map((l) => parseJSON(l))
    : []
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex')
const slug = (s) =>
  String(s)
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase()
const snake = (s) =>
  String(s)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .toLowerCase()
const camel = (s) =>
  snake(s)
    .split('_')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('')

// ------------------------------------------------------------------ project layout
// Everything rails-anything writes lives in <repo>/rails: the Rails app itself, and port/ for the
// migration's own files (plan, decisions, cases, rules, map).
function layout(repo) {
  const root = path.resolve(repo || '.')
  const rails = path.join(root, 'rails')
  const port = path.join(rails, 'port')
  return {
    root,
    rails,
    port,
    state: path.join(port, 'state.json'),
    plan: path.join(port, 'PLAN.md'),
    planJson: path.join(port, 'plan.json'),
    task: path.join(port, 'TASK.md'),
    map: path.join(port, 'MAP.md'),
    decisions: path.join(port, 'DECISIONS.md'),
    glossary: path.join(port, 'GLOSSARY.md'),
    handoff: path.join(port, 'HANDOFF.md'),
    rules: path.join(port, 'RULES.md'),
    cases: path.join(port, 'cases'),
    appCases: path.join(port, 'app-cases'),
    settings: path.join(port, 'app-cases', 'rails-anything.json'),
    reports: path.join(port, 'reports'),
  }
}

const loadState = (L) => readJSON(L.state, { units: {}, gates: {} })
const saveState = (L, s) => writeJSON(L.state, s)

// ------------------------------------------------------------------ processes
function which(cmd) {
  const r = spawnSync(IS_WIN ? 'where' : 'sh', IS_WIN ? [cmd] : ['-c', `command -v ${cmd}`], { encoding: 'utf8' })
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null
}

let pythonCmd
function python() {
  if (pythonCmd !== undefined) return pythonCmd
  for (const c of IS_WIN ? ['python', 'python3', 'py'] : ['python3', 'python']) {
    const r = spawnSync(c, ['-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8' })
    if (r.status === 0 && r.stdout.trim() === '3') return (pythonCmd = c)
  }
  return (pythonCmd = null)
}

function runSync(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: IS_WIN && !opts.noShell, maxBuffer: 64 << 20, ...opts })
  return { code: r.status, stdout: r.stdout || '', stderr: (r.stderr || '') + (r.error ? r.error.message : '') }
}

// Runs a harness: one JSON request on stdin, JSON-lines events on stdout.
function runHarness(argv, request, { env = {}, cwd, timeoutMs = 600000, onEvent } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(argv[0], argv.slice(1), {
      cwd,
      env: { ...process.env, ...env },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    const events = []
    let buf = ''
    let err = ''
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs)
    child.stdout.on('data', (d) => {
      buf += d
      let i
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim()
        buf = buf.slice(i + 1)
        if (!line) continue
        let ev
        try {
          ev = parseJSON(line)
        } catch {
          ev = { event: 'log', message: line }
        }
        events.push(ev)
        if (onEvent) onEvent(ev)
      }
    })
    child.stderr.on('data', (d) => (err += d))
    child.on('error', reject)
    child.on('close', (code) => {
      clearTimeout(timer)
      const fatal = events.find((e) => e.event === 'fatal')
      if (fatal) return reject(new Error(fatal.message))
      if (code !== 0 && !events.some((e) => e.event === 'done'))
        return reject(new Error(`harness exited with ${code}: ${err.trim().slice(-1500)}`))
      resolve({ events, stderr: err })
    })
    child.stdin.end(typeof request === 'string' ? request : JSON.stringify(request))
  })
}

// ------------------------------------------------------------------ JSON that keeps 1 and 1.0 apart
// Numbers parse to { $n: "<lexeme>" } so int/float kinds survive comparison.
function parseJSON(text) {
  let i = 0
  const ws = () => {
    while (i < text.length && ' \t\r\n'.includes(text[i])) i++
  }
  const val = () => {
    ws()
    const c = text[i]
    if (c === '{') {
      i++
      const o = {}
      ws()
      if (text[i] === '}') return i++, o
      for (;;) {
        ws()
        const k = val()
        ws()
        i++ // :
        o[k] = val()
        ws()
        if (text[i++] === '}') return o
      }
    }
    if (c === '[') {
      i++
      const a = []
      ws()
      if (text[i] === ']') return i++, a
      for (;;) {
        a.push(val())
        ws()
        if (text[i++] === ']') return a
      }
    }
    if (c === '"') {
      let j = i + 1
      while (text[j] !== '"') j += text[j] === '\\' ? 2 : 1
      const s = JSON.parse(text.slice(i, j + 1))
      i = j + 1
      return s
    }
    const m = /^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i, i + 400))
    if (!m) throw new Error(`bad JSON at ${i}`)
    i += m[0].length
    if (m[0] === 'true') return true
    if (m[0] === 'false') return false
    if (m[0] === 'null') return null
    return { $n: m[0] }
  }
  const v = val()
  return v
}

// Back to plain JSON values (numbers become numbers).
function plain(v) {
  if (Array.isArray(v)) return v.map(plain)
  if (v && typeof v === 'object') {
    if ('$n' in v && Object.keys(v).length === 1) return Number(v.$n)
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]))
  }
  return v
}

// Canonical JSON text with numbers written by kind: ints as digits, floats always with a dot.
function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']'
  if (v && typeof v === 'object') {
    if ('$n' in v && Object.keys(v).length === 1) {
      const isFloat = /[.eE]/.test(v.$n)
      const n = Number(v.$n)
      if (!isFloat) return BigInt(v.$n).toString()
      return Number.isInteger(n) ? n.toFixed(1) : String(n)
    }
    // {"$float": "4.6e+18"} (exact doubles from some harnesses) is the same value as a float literal
    if ('$float' in v && Object.keys(v).length === 1 && Number.isFinite(Number(v.$float)) && !Object.is(Number(v.$float), -0)) {
      return canon({ $n: /[.eE]/.test(v.$float) ? String(v.$float) : `${v.$float}.0` })
    }
    return (
      '{' +
      Object.keys(v)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + canon(v[k]))
        .join(',') +
      '}'
    )
  }
  return JSON.stringify(v)
}

// ------------------------------------------------------------------ output
const color = (code) => (s) => (process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[${code}m${s}\x1b[0m` : s)
const green = color('32')
const red = color('31')
const yellow = color('33')
const bold = color('1')
const dim = color('2')

function relTo(root, p) {
  return path.relative(root, p).split(path.sep).join('/')
}

module.exports = {
  PKG,
  IS_WIN,
  parseArgs,
  readJSON,
  writeJSON,
  writeFile,
  writeIfMissing,
  readLines,
  readCases,
  sha256,
  slug,
  snake,
  camel,
  layout,
  loadState,
  saveState,
  which,
  python,
  runSync,
  runHarness,
  parseJSON,
  plain,
  canon,
  green,
  red,
  yellow,
  bold,
  dim,
  relTo,
}

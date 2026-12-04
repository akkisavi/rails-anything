'use strict'
// One unit at a time: bridge (Ruby skeleton), record (original's behavior), diff (port vs recording),
// gate (done means gate passes), rules (behavior the user corrected).
const fs = require('node:fs')
const path = require('node:path')
const adapters = require('./adapters')
const {
  PKG, layout, loadState, saveState, readJSON, writeFile, readLines, sha256, slug, snake, camel, parseArgs,
  runHarness, runSync, which, canon, readCases, plain, green, red, yellow, bold, dim, relTo,
} = require('./util')

// ------------------------------------------------------------------ plan lookup
function loadPlan(L) {
  const p = readJSON(L.planJson)
  if (!p) throw new Error(`no plan: run rails-anything analyze ${L.root} first`)
  return p
}

function findUnit(L, id) {
  const p = loadPlan(L)
  let u = p.units.find((x) => x.id === id)
  if (!u) {
    const hits = p.units.filter((x) => x.id.endsWith(':' + id) || x.name === id || x.qualified_name === id)
    if (hits.length === 1) u = hits[0]
    else if (hits.length > 1) throw new Error(`"${id}" is ambiguous: ${hits.map((h) => h.id).join(', ')}`)
  }
  if (!u) throw new Error(`unit "${id}" not in the plan; see rails/port/plan.json`)
  return u
}

// Where a unit's Ruby port lives and how it is called.
function portTarget(L, u) {
  const base = path.basename(u.file).replace(/\.[^.]+$/, '').replace(/\.(blade)$/, '')
  const mod = camel(u.owner || base) || 'Ported'
  return {
    file: path.join(L.rails, 'app', 'services', `${snake(mod)}.rb`),
    receiver: mod,
    method: snake(u.name),
    instance: !!u.instance,
  }
}

function casesFile(L, u) {
  return path.join(L.cases, `${slug(u.id)}.jsonl`)
}

// ------------------------------------------------------------------ bridge
function rubyParams(u) {
  return (u.params || [])
    .filter((p) => !['self', 'cls'].includes(p.name))
    .map((p) => {
      const d = rubyDefault(p.default)
      return d === undefined ? snake(p.name) : `${snake(p.name)} = ${d}`
    })
    .join(', ')
}

// Simple literal defaults carry over; anything else is left for the agent.
function rubyDefault(src) {
  if (src === null || src === undefined || src === '') return undefined
  const t = String(src).trim()
  if (/^-?\d+(\.\d+)?$/.test(t)) return t
  if (/^(None|null|nil|undefined)$/.test(t)) return 'nil'
  if (/^(True|true)$/.test(t)) return 'true'
  if (/^(False|false)$/.test(t)) return 'false'
  const q = t.match(/^(['"])(.*)\1$/s)
  if (q) return JSON.stringify(q[2])
  if (/^\[\s*\]$/.test(t)) return '[]'
  if (/^\{\s*\}$/.test(t)) return '{}'
  return undefined
}

function cmdBridge(argv) {
  const a = parseArgs(argv)
  const L = layout(a._[0])
  const u = findUnit(L, a._[1])
  const t = portTarget(L, u)
  const endState = a.endState || 'replace'
  if (!['replace', 'scaffold', 'keep'].includes(endState)) throw new Error('--end-state is replace, scaffold or keep')
  const params = rubyParams(u)
  const sig = `${t.instance ? '' : 'self.'}${t.method}${params ? `(${params})` : ''}`
  const stub = [
    `  # Port of ${u.id} (${u.lang}, lines ${u.line_start}-${u.line_end}).`,
    `  # Keep the original's behavior, bugs included; raise where it raises.`,
    `  def ${sig}`,
    `    raise NotImplementedError, "port ${u.id}"`,
    '  end',
  ].join('\n')
  let text
  let created = false
  if (fs.existsSync(t.file)) {
    text = fs.readFileSync(t.file, 'utf8')
    if (new RegExp(`def\\s+${t.instance ? '' : 'self\\.'}${t.method}\\b`).test(text)) {
      console.log(`${relTo(L.root, t.file)} already defines ${t.method}; not changed`)
    } else {
      const i = text.lastIndexOf('\nend')
      text = text.slice(0, i) + '\n\n' + stub + text.slice(i)
      writeFile(t.file, text)
    }
  } else {
    created = true
    text = `# frozen_string_literal: true\n\n# Ported from ${u.file} by rails-anything.\n${t.instance ? 'class' : 'module'} ${t.receiver}\n${stub}\nend\n`
    writeFile(t.file, text)
  }
  const s = loadState(L)
  s.units[u.id] = { ...(s.units[u.id] || {}), port_file: relTo(L.root, t.file), receiver: t.receiver, method: t.method, instance: t.instance, end_state: endState, status: s.units[u.id]?.status || 'bridged' }
  saveState(L, s)
  writeTask(L, u, t)
  console.log(`${created ? 'created' : 'updated'} ${relTo(L.root, t.file)}: ${t.receiver}${t.instance ? '#' : '.'}${t.method}`)
  console.log(`task: ${relTo(L.root, L.task)}\nnext: rails-anything record ${a._[0] || '.'} ${u.id}`)
  return 0
}

function writeTask(L, u, t) {
  const repo = path.relative(process.cwd(), L.root) || '.'
  writeFile(
    L.task,
    `# Task: port ${u.id}

Source: \`${u.file}\` lines ${u.line_start}-${u.line_end} (${u.lang}).
Ruby port: \`${relTo(L.root, t.file)}\`, \`${t.receiver}${t.instance ? '#' : '.'}${t.method}\`.

1. Read \`rails/port/RULES.md\` (\`rails-anything rules ${repo}\`) and the language notes in the skill
   (\`languages/${u.lang === 'typescript' ? 'javascript' : u.lang}.md\`).
2. Record the original if not done yet: \`rails-anything record ${repo} "${u.id}"\`.
3. Write the port. Keep behavior, bugs included. Raise where the original raises, with the mapped
   Ruby error class. Compute every result; never copy recorded answers into the code.
4. \`rails-anything diff ${repo} "${u.id}"\` until it reports N/N.
5. \`rails-anything gate ${repo} "${u.id}"\` must pass. Then report to the user and wait.
${u.risks && u.risks.length ? `\nRisks: ${u.risks.join('; ')}\n` : ''}`,
  )
}

// ------------------------------------------------------------------ record
async function cmdRecord(argv) {
  const a = parseArgs(argv, ['fromTests', 'pinClock', 'noGenerate'])
  const L = layout(a._[0])
  const u = findUnit(L, a._[1])
  if (!u.recordable) throw new Error(`${u.id} is a ${u.kind} and cannot be recorded alone; check it through app record/replay`)
  const extra = a.inputs ? readLines(path.resolve(a.inputs)).filter((c) => !c.fn || c.fn === u.name).map((c) => ({ args: c.args || [], kwargs: c.kwargs || {}, origin: 'input' })) : []
  if (a.fromTests) {
    const t = require('./fromtests').captureFromTests(L.root, u, a.rest, { log: (m) => console.error(dim(m)) })
    console.error(dim(`the test suite made ${t.calls.length} distinct calls to ${u.name}${t.status ? ` (tests exited with ${t.status})` : ''}`))
    if (!t.calls.length && t.status) console.error(t.output.trim().split('\n').slice(-15).join('\n'))
    extra.push(...t.calls)
  }
  console.error(dim(`recording ${u.id} (runs the original code)`))
  const r = await adapters.record(L.root, u.lang, {
    moduleFile: u.file,
    fn: u.name,
    cases: extra,
    count: a.noGenerate ? 0 : a.count === undefined ? 40 : Number(a.count),
    pinClock: !!a.pinClock,
    seed: Number(a.seed || 1),
    mode: a.fuzz ? 'fuzz' : 'edge',
  })
  const file = casesFile(L, u)
  const text = r.cases.map((c, i) => `{"ref":"c${i + 1}","origin":${JSON.stringify(c.origin || 'generated')},"args":${canon(c.args)},"kwargs":${canon(c.kwargs || {})},"stable":${!!c.stable},"outcome":${canon(c.outcome)},"stdout":${JSON.stringify(c.stdout || '')},"stderr":${JSON.stringify(c.stderr || '')}}`).join('\n') + '\n'
  writeFile(file, text)
  const s = loadState(L)
  s.units[u.id] = { ...(s.units[u.id] || {}), cases_file: relTo(L.root, file), cases_sha: sha256(text), recorded_at: new Date().toISOString(), runtime: r.runtime, pin_clock: !!a.pinClock, source_sha: sha256(fs.readFileSync(path.join(L.root, u.file))) }
  saveState(L, s)
  const raises = r.cases.filter((c) => c.outcome.kind === 'raise').length
  const unstable = r.cases.filter((c) => c.stable === false).length
  console.log(`${r.cases.length} cases (${raises} raise) from ${r.runtime} -> ${relTo(L.root, file)}`)
  if (unstable) console.log(yellow(`${unstable} cases differ between two runs of the original (clock, random, order): pin them or ask the user`))
  const covered = new Set(r.cases.map((c) => plain(c.outcome).raise_line).filter(Boolean))
  const missing = (u.raise_lines || []).filter((l) => !covered.has(l))
  if (missing.length) console.log(yellow(`raise at line ${missing.join(', ')} not reached: add inputs with --inputs`))
  return 0
}

// ------------------------------------------------------------------ compare
const ERROR_EQUIV = [
  ['ValueError', 'ArgumentError', 'IllegalArgumentException', 'ArgumentException', 'InvalidArgumentException', 'RangeError', 'NumberFormatException', 'FormatException', 'DomainError'],
  ['TypeError', 'TypeError', 'ClassCastException', 'InvalidCastException'],
  ['KeyError', 'KeyError', 'NoSuchElementException', 'KeyNotFoundException'],
  ['IndexError', 'IndexError', 'IndexOutOfBoundsException', 'ArrayIndexOutOfBoundsException', 'StringIndexOutOfBoundsException', 'IndexOutOfRangeException', 'OutOfRangeException'],
  ['ZeroDivisionError', 'ZeroDivisionError', 'ArithmeticException', 'DivideByZeroException', 'DivisionByZeroError'],
  ['NotImplementedError', 'NotImplementedError', 'UnsupportedOperationException', 'NotImplementedException', 'NotSupportedException'],
  ['RuntimeError', 'RuntimeError', 'Error', 'Exception', 'RuntimeException', 'IllegalStateException', 'InvalidOperationException', 'StandardError'],
  ['NullPointerException', 'NoMethodError', 'NullReferenceException', 'AttributeError'],
]
const simpleName = (t) => String(t || '').split(/::|\./).pop()
function sameError(a, b) {
  const x = simpleName(a)
  const y = simpleName(b)
  if (x === y) return true
  return ERROR_EQUIV.some((g) => g.includes(x) && g.includes(y))
}

function compareCase(rec, got, opts = {}) {
  const ro = plain(rec.outcome)
  const go = got.outcome
  if (ro.kind !== go.kind) return { ok: false, at: 'outcome', detail: `original ${ro.kind === 'raise' ? `raised ${ro.type}` : 'returned'}, port ${go.kind === 'raise' ? `raised ${go.type}: ${go.message}` : 'returned'}` }
  if (ro.kind === 'raise') {
    if (!sameError(ro.type, go.type)) return { ok: false, at: 'error type', detail: `${ro.type} vs ${go.type}` }
    if (opts.messages && ro.message !== go.message) return { ok: false, at: 'error message', detail: `${JSON.stringify(ro.message)} vs ${JSON.stringify(go.message)}` }
  } else {
    const a = canon(rec.outcome.value)
    const b = canon(got.outcome.value)
    if (a !== b) return { ok: false, at: firstDiff(rec.outcome.value, got.outcome.value), detail: `${a.slice(0, 160)} vs ${b.slice(0, 160)}` }
  }
  const norm = (s) => String(s || '').replace(/\r\n/g, '\n')
  if (norm(rec.stdout) !== norm(got.stdout)) return { ok: false, at: 'stdout', detail: `${JSON.stringify(rec.stdout).slice(0, 120)} vs ${JSON.stringify(got.stdout).slice(0, 120)}` }
  return { ok: true }
}

function firstDiff(a, b, p = '$') {
  if (canon(a) === canon(b)) return null
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return `${p} length`
    for (let i = 0; i < a.length; i++) if (canon(a[i]) !== canon(b[i])) return firstDiff(a[i], b[i], `${p}[${i}]`)
  }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !('$n' in a) && !('$n' in b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (canon(a[k]) !== canon(b[k])) return firstDiff(a[k], b[k], `${p}.${k}`)
  }
  const kind = (v) => (v && typeof v === 'object' && '$n' in v ? (/[.eE]/.test(v.$n) ? 'float' : 'int') : Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v)
  return kind(a) !== kind(b) ? `${p} (${kind(a)} vs ${kind(b)})` : p
}

// ------------------------------------------------------------------ diff
async function replay(L, u, entry, cases, command = 'replay') {
  if (!which('ruby')) throw new Error('ruby is not installed; run rails-anything doctor')
  const req = {
    command,
    code_file: path.join(L.root, entry.port_file),
    receiver: entry.receiver,
    method: entry.method,
    instance: !!entry.instance,
    pin_clock: !!entry.pin_clock,
    cases: cases.map((c) => ({ ref: c.ref, args: c.args, kwargs: c.kwargs })),
    iterations: 30,
  }
  if (entry.boot_rails) req.rails_root = L.rails
  const casesRaw = '[' + cases.map((c) => `{"ref":${JSON.stringify(c.ref)},"args":${canon(c.args || [])},"kwargs":${canon(c.kwargs || {})}}`).join(',') + ']'
  const raw = JSON.stringify({ ...req, cases: '__CASES__' }).replace('"__CASES__"', casesRaw)
  const cwd = fs.existsSync(L.rails) ? L.rails : L.root
  const { events } = await runHarness(['ruby', path.join(PKG, 'harness', 'ruby_replay.rb')], raw, { cwd })
  return events.filter((e) => e.event === 'case')
}

async function diffUnit(L, u, opts = {}) {
  const s = loadState(L)
  const entry = s.units[u.id]
  if (!entry || !entry.port_file) throw new Error(`${u.id} has no port yet: rails-anything bridge ${L.root} "${u.id}"`)
  const cases = readCases(casesFile(L, u))
  if (!cases.length) throw new Error(`no recorded cases: rails-anything record ${L.root} "${u.id}"`)
  const known = readLines(path.join(L.port, 'known-diffs.jsonl')).filter((k) => k.unit === u.id)
  const got = await replay(L, u, entry, cases)
  const byRef = Object.fromEntries(got.map((g) => [g.ref, g]))
  const results = cases.map((c) => {
    const g = byRef[c.ref]
    if (!g) return { ref: c.ref, ok: false, at: 'missing', detail: 'no result' }
    const kd = known.find((k) => canon(k.args) === canon(c.args))
    if (kd) return { ref: c.ref, ok: canon(kd.actual) === canon(plain(g.outcome)), at: 'known diff', detail: kd.reason, known: true }
    return { ref: c.ref, args: c.args, ...compareCase(c, g, opts) }
  })
  const matched = results.filter((r) => r.ok).length
  // trend: three port changes in a row with no new matching case means stalled
  const portSha = sha256(fs.readFileSync(path.join(L.root, entry.port_file)))
  const hist = entry.trend || []
  if (!hist.length || hist[hist.length - 1].sha !== portSha) hist.push({ sha: portSha, matched })
  else hist[hist.length - 1].matched = matched
  entry.trend = hist.slice(-10)
  const last = entry.trend.slice(-4)
  const stalled = matched < cases.length && last.length === 4 && last.slice(1).every((h) => h.matched <= last[0].matched)
  entry.last_diff = { matched, total: cases.length, at: new Date().toISOString() }
  s.units[u.id] = entry
  saveState(L, s)
  const groups = {}
  for (const r of results.filter((x) => !x.ok)) (groups[r.at] = groups[r.at] || []).push(r)
  return { matched, total: cases.length, results, groups, stalled }
}

// Ruby harness emits plain JSON numbers; wrap them like parseJSON does so int/float kinds compare.
function rawOutcome(o) {
  const wrap = (v) => {
    if (typeof v === 'number') return { $n: Number.isInteger(v) && !Object.is(v, -0) ? String(v) : String(v).includes('.') || String(v).includes('e') ? String(v) : v.toFixed(1) }
    if (Array.isArray(v)) return v.map(wrap)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, wrap(x)]))
    return v
  }
  return o.kind === 'return' ? { ...o, value: wrap(o.value) } : o
}

async function cmdDiff(argv) {
  const a = parseArgs(argv, ['json', 'messages', 'redact'])
  const L = layout(a._[0])
  const u = findUnit(L, a._[1])
  const d = await diffUnit(L, u, { messages: a.messages })
  if (a.json) {
    process.stdout.write(JSON.stringify({ unit: u.id, matched: d.matched, total: d.total, stalled: d.stalled, mismatches: d.results.filter((r) => !r.ok).map((r) => (a.redact ? { ref: r.ref, at: r.at } : r)) }, null, 2) + '\n')
    return d.matched === d.total ? 0 : 1
  }
  const tag = d.matched === d.total ? green : red
  console.log(tag(`${d.matched}/${d.total} cases match`) + ` for ${u.id}`)
  const sorted = Object.entries(d.groups).sort((x, y) => y[1].length - x[1].length)
  for (const [at, rs] of sorted) {
    console.log(`  ${rs.length} differ at ${bold(at)}, e.g. ${rs[0].ref} args=${a.redact ? '<redacted>' : JSON.stringify(plain(rs[0].args || [])).slice(0, 100)}: ${a.redact ? '' : rs[0].detail}`)
  }
  if (d.stalled) console.log(yellow('stalled: three changes to the port gained no matching case. Stop and show the user the remaining mismatches.'))
  return d.matched === d.total ? 0 : 1
}

// ------------------------------------------------------------------ rules
function cmdRules(argv) {
  const a = parseArgs(argv)
  const L = layout(a._[0])
  let text = fs.existsSync(L.rules) ? fs.readFileSync(L.rules, 'utf8') : '# Port rules\n\nBehavior the user corrected. Every unit keeps every rule.\n\n'
  if (a.add) {
    text += `- ${String(a.add).trim()} (${new Date().toISOString().slice(0, 10)})\n`
    writeFile(L.rules, text)
    console.log(`added to ${relTo(L.root, L.rules)}`)
    return 0
  }
  const rules = text.split('\n').filter((l) => l.startsWith('- '))
  console.log(rules.length ? rules.join('\n') : 'no rules yet')
  return 0
}

// ------------------------------------------------------------------ gate
function countTests(L) {
  let n = 0
  const walk = (d) => {
    if (!fs.existsSync(d)) return
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) walk(p)
      else if (/_test\.rb$|_spec\.rb$/.test(e.name)) {
        const t = fs.readFileSync(p, 'utf8')
        n += (t.match(/^\s*(def test_|test\s+["']|it\s+["'])/gm) || []).length
        n += (t.match(/\bassert(_\w+)?\b|\bexpect\(/g) || []).length
      }
    }
  }
  walk(path.join(L.rails, 'test'))
  walk(path.join(L.rails, 'spec'))
  return n
}

async function gateUnit(L, u, opts = {}) {
  const checks = []
  const add = (name, ok, fix) => checks.push({ name, ok, fix: ok ? undefined : fix })
  const s = loadState(L)
  const entry = s.units[u.id] || {}
  const repo = path.relative(process.cwd(), L.root) || '.'
  if (!entry.port_file) {
    add('bridged', false, `rails-anything bridge ${repo} "${u.id}"`)
    return { ok: false, checks }
  }
  const portPath = path.join(L.root, entry.port_file)
  const port = fs.readFileSync(portPath, 'utf8')
  const cf = casesFile(L, u)
  const casesText = fs.existsSync(cf) ? fs.readFileSync(cf, 'utf8') : ''
  add('recorded', !!casesText, `rails-anything record ${repo} "${u.id}"`)
  add('recording untouched', !casesText || sha256(casesText) === entry.cases_sha, 'cases.jsonl was edited: record again, never edit the recording')
  const src = path.join(L.root, u.file)
  add('recording fresh', !fs.existsSync(src) || !entry.source_sha || sha256(fs.readFileSync(src)) === entry.source_sha, `the original changed: rails-anything record ${repo} "${u.id}"`)

  const syntax = runSync('ruby', ['-c', portPath], { noShell: true })
  add('ruby syntax', syntax.code === 0, syntax.stderr.trim().split('\n')[0])

  // the method's own body, for the content checks
  const m = new RegExp(`def\\s+${entry.instance ? '' : 'self\\.'}${entry.method}\\b`).exec(port)
  add('method defined', !!m, `define ${entry.receiver}${entry.instance ? '#' : '.'}${entry.method} in ${entry.port_file}`)
  add('no stubs', !/NotImplementedError|\bTODO\b|\bFIXME\b|raise\s+["']not implemented/i.test(port), 'remove NotImplementedError / TODO stubs')
  add('no debugging', !/\bbinding\.(pry|irb)\b|\bdebugger\b|\bbyebug\b/.test(port), 'remove binding.irb / debugger calls')

  // no copied answers: long recorded string results or distinctive numbers written into the port
  const cases = readCases(cf)
  const literals = new Set()
  for (const c of cases) {
    const v = plain(c.outcome)
    if (v.kind !== 'return') continue
    const visit = (x) => {
      if (typeof x === 'string' && x.length >= 8 && !/^\s*$/.test(x)) literals.add(x)
      else if (typeof x === 'number' && Math.abs(x) >= 10000 && !Number.isInteger(Math.log10(Math.abs(x)))) literals.add(String(x))
      else if (Array.isArray(x)) x.forEach(visit)
      else if (x && typeof x === 'object') Object.values(x).forEach(visit)
    }
    visit(v.value)
  }
  const srcText = fs.existsSync(src) ? fs.readFileSync(src, 'utf8') : ''
  const copied = [...literals].filter((l) => port.includes(l) && !srcText.includes(l))
  add('computes its results', copied.length === 0, `recorded results written into the port: ${copied.slice(0, 3).map((x) => JSON.stringify(x)).join(', ')}`)

  // size: at most 3x the original + 50
  const origLines = (u.line_end || 0) - (u.line_start || 0) + 1
  const portLines = port.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length
  add('size', !origLines || portLines <= origLines * 3 + 50 || opts.fileLevel, `port is ${portLines} lines for a ${origLines}-line original: fold repeated code, use Ruby/ActiveSupport`)

  // error paths reached
  const covered = new Set(cases.map((c) => plain(c.outcome).raise_line).filter(Boolean))
  const missing = (u.raise_lines || []).filter((l) => !covered.has(l))
  add('error paths recorded', missing.length === 0, `no recorded case reaches the raise at ${u.file}:${missing.join(',')}: add one with record --inputs`)

  // tests never shrink
  const tests = countTests(L)
  const prev = s.gates?.tests || 0
  add('tests kept', tests >= prev, `tests/assertions went from ${prev} to ${tests}: never weaken a test`)

  // diff
  let d = null
  if (casesText && m) {
    try {
      d = await diffUnit(L, u)
      add(`cases match (${d.matched}/${d.total})`, d.matched === d.total, `rails-anything diff ${repo} "${u.id}"`)
    } catch (e) {
      add('cases match', false, e.message.split('\n')[0])
    }
  }

  // rubocop when the Rails app has it
  if (fs.existsSync(path.join(L.rails, 'Gemfile')) && /rubocop/.test(fs.readFileSync(path.join(L.rails, 'Gemfile'), 'utf8')) && !opts.noLint) {
    const r = runSync('bundle', ['exec', 'rubocop', '--format', 'simple', entry.port_file.replace(/^rails\//, '')], { cwd: L.rails })
    add('rubocop', r.code === 0, (r.stdout.split('\n').find((l) => /^[A-Z]:/.test(l.trim())) || 'run bundle exec rubocop -a').trim())
  }

  const ok = checks.every((c) => c.ok)
  const s2 = loadState(L)
  if (ok) {
    s2.units[u.id] = { ...s2.units[u.id], status: 'done', gated_at: new Date().toISOString() }
    s2.gates = { ...(s2.gates || {}), tests: Math.max(tests, prev) }
  } else if (s2.units[u.id]) s2.units[u.id].status = 'in progress'
  saveState(L, s2)
  return { ok, checks, diff: d }
}

async function cmdGate(argv) {
  const a = parseArgs(argv, ['json', 'all', 'noLint', 'app'])
  const L = layout(a._[0])
  if (a.app) return require('./app').cmdAppGate(argv)
  const ids = a.all ? Object.keys(loadState(L).units) : [a._[1]]
  if (!ids[0]) throw new Error('usage: rails-anything gate <repo> <unit-id> | --all | --app')
  let allOk = true
  const out = []
  for (const id of ids) {
    const u = findUnit(L, id)
    const g = await gateUnit(L, u, { noLint: a.noLint })
    allOk = allOk && g.ok
    out.push({ unit: u.id, ok: g.ok, checks: g.checks })
    if (!a.json) {
      console.log(`${g.ok ? green('PASS') : red('FAIL')} ${u.id}`)
      for (const c of g.checks) console.log(`  ${c.ok ? green('ok  ') : red('fail')} ${c.name}${c.ok ? '' : dim(`  -> ${c.fix}`)}`)
    }
  }
  if (a.json) process.stdout.write(JSON.stringify(out, null, 2) + '\n')
  return allOk ? 0 : 1
}

module.exports = { cmdBridge, cmdRecord, cmdDiff, cmdGate, cmdRules, findUnit, loadPlan, portTarget, gateUnit, diffUnit, compareCase, sameError }

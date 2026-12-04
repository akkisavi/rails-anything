'use strict'
// Runs PortPilot's language adapters (the recorders) on the original code.
// Recording EXECUTES the original: work on a copy, with a test database.
const fs = require('node:fs')
const path = require('node:path')
const { PKG, python, which, runHarness, canon } = require('./util')

const POLYGLOT = { go: 'go', java: 'javac', kotlin: 'kotlinc', csharp: 'dotnet', php: 'php', rust: 'rustc', swift: 'swiftc', ruby: 'ruby' }

function adaptersDir() {
  // Inside the PortPilot repo the live adapters win over a copy left by `npm pack`.
  const dev = path.resolve(PKG, '..', '..', 'adapters')
  if (fs.existsSync(path.join(dev, 'polyglot', 'harness.py'))) return dev
  const bundled = path.join(PKG, 'adapters')
  if (fs.existsSync(path.join(bundled, 'polyglot'))) return bundled
  throw new Error('language adapters missing: reinstall rails-anything')
}

// argv + env for a language's harness, or throws with what to install.
function harnessFor(lang) {
  const dir = adaptersDir()
  const py = python()
  if (lang === 'python') {
    if (!py) throw new Error('python 3 is required to record Python code')
    return { argv: [py, '-X', 'utf8', '-I', '-B', path.join(dir, 'python', 'harness.py')], env: {} }
  }
  if (lang === 'javascript' || lang === 'typescript') {
    return { argv: [process.execPath, '--enable-source-maps', path.join(dir, 'node', 'harness.mjs')], env: {} }
  }
  if (POLYGLOT[lang]) {
    if (!py) throw new Error(`python 3 is required to drive the ${lang} recorder`)
    if (!which(POLYGLOT[lang])) throw new Error(`${POLYGLOT[lang]} is not installed (needed to record ${lang}); run rails-anything doctor`)
    return { argv: [py, '-X', 'utf8', '-B', path.join(dir, 'polyglot', 'harness.py')], env: { PORTPILOT_LANGUAGE: lang } }
  }
  throw new Error(`no recorder for ${lang}`)
}

function supported(lang) {
  return lang === 'python' || lang === 'javascript' || lang === 'typescript' || !!POLYGLOT[lang]
}

async function analyzeUnits(root, lang) {
  const h = harnessFor(lang)
  const { events } = await runHarness(h.argv, { command: 'analyze' }, { env: { ...h.env, PORTPILOT_SRC: root }, cwd: root })
  return {
    files: events.filter((e) => e.event === 'file'),
    units: events.filter((e) => e.event === 'unit'),
  }
}

async function record(root, lang, { moduleFile, fn, cases = [], count = 40, seed = 1, mode = 'edge', pinClock = false, onEvent }) {
  const h = harnessFor(lang)
  const req = { command: 'record', module_file: moduleFile, function: fn, cases: '__CASES__', generate: count ? { count, seed, mode } : null, pin_clock: !!pinClock }
  // cases keep their int/float kinds ({ $n } values) on the way in
  const raw = JSON.stringify(req).replace('"__CASES__"', canon(cases))
  const { events } = await runHarness(h.argv, raw, { env: { ...h.env, PORTPILOT_SRC: root }, cwd: root, onEvent })
  return {
    runtime: events.find((e) => e.event === 'plan')?.runtime,
    cases: events.filter((e) => e.event === 'case'),
  }
}

module.exports = { adaptersDir, harnessFor, supported, analyzeUnits, record }

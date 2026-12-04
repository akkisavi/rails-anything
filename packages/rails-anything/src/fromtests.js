'use strict'
// record --from-tests: run the original's own test suite with the unit's function instrumented,
// and turn every call it makes into a recorded case. The source file is edited for the run only
// and restored byte for byte afterwards (also after a crash: a .ra-backup copy is kept until then).
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { IS_WIN, parseJSON } = require('./util')

const MAX_CALLS = 2000

function pyInstrument(text, fn, capFile) {
  if (!new RegExp(`^(async\\s+)?def\\s+${fn}\\s*\\(`, 'm').test(text)) return null
  return `${text.replace(/\s*$/, '\n')}

# --- rails-anything --from-tests capture (removed after the run) ---
def __ra_wrap(__ra_f):
    import functools as __ra_ft, json as __ra_json
    @__ra_ft.wraps(__ra_f)
    def __ra_w(*a, **k):
        try:
            with open(${JSON.stringify(capFile)}, "a", encoding="utf-8") as __ra_o:
                __ra_o.write(__ra_json.dumps({"args": list(a), "kwargs": k}, allow_nan=False) + "\\n")
        except Exception:
            pass
        return __ra_f(*a, **k)
    return __ra_w
${fn} = __ra_wrap(${fn})
`
}

function jsInstrument(text, fn, capFile) {
  const re = new RegExp(`(^|\\n)([ \\t]*(?:export\\s+(?:default\\s+)?)?)(async\\s+)?function\\s*(\\*?)\\s*${fn}\\s*\\(`)
  const m = re.exec(text)
  if (!m || m[4]) return null // generators stay out
  const cap = `(function(__a){try{var __fs=(typeof require!=="undefined"?require("fs"):process.getBuiltinModule("fs"));__fs.appendFileSync(${JSON.stringify(capFile)},JSON.stringify({args:__a})+"\\n")}catch(e){}})`
  const wrapper = `${m[1]}${m[2]}function ${fn}(...__ra_a){${cap}(__ra_a);return __ra_orig_${fn}.apply(this,__ra_a)}\n${m[3] || ''}function __ra_orig_${fn}(`
  return text.slice(0, m.index) + wrapper + text.slice(m.index + m[0].length)
}

const INSTRUMENT = { python: pyInstrument, javascript: jsInstrument, typescript: jsInstrument }

function restoreLeftovers(file) {
  const bak = file + '.ra-backup'
  if (fs.existsSync(bak)) {
    fs.copyFileSync(bak, file)
    fs.rmSync(bak)
  }
}

// Returns [{args, kwargs, origin: 'test'}] for every distinct JSON-encodable call.
function captureFromTests(root, unit, command, { timeoutMs = 900000, log = () => {} } = {}) {
  const instrument = INSTRUMENT[unit.lang]
  if (!instrument) throw new Error(`--from-tests supports Python, TypeScript and JavaScript; record ${unit.lang} with --inputs`)
  if (!command.length) throw new Error('usage: rails-anything record <repo> <unit> --from-tests -- <test command, e.g. pytest or npx jest>')
  if (unit.owner) throw new Error(`${unit.id} is a method; --from-tests instruments top-level functions`)
  const file = path.join(root, unit.file)
  restoreLeftovers(file)
  const original = fs.readFileSync(file)
  const capFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ra-tests-')), 'calls.jsonl').split(path.sep).join('/')
  const edited = instrument(original.toString('utf8'), unit.name, capFile)
  if (!edited) throw new Error(`could not instrument ${unit.name} in ${unit.file} (only plain function declarations)`)
  fs.copyFileSync(file, file + '.ra-backup')
  const restore = () => {
    fs.writeFileSync(file, original)
    fs.rmSync(file + '.ra-backup', { force: true })
  }
  const onSignal = () => {
    restore()
    process.exit(130)
  }
  process.once('SIGINT', onSignal)
  let run
  try {
    fs.writeFileSync(file, edited)
    log(`running the tests with ${unit.name} instrumented: ${command.join(' ')}`)
    const env = { ...process.env, CI: '1' }
    delete env.NODE_TEST_CONTEXT // a parent `node --test` would swallow the child's tests
    run = spawnSync(command[0], command.slice(1), { cwd: root, encoding: 'utf8', shell: IS_WIN, timeout: timeoutMs, env, maxBuffer: 256 << 20 })
  } finally {
    restore()
    process.removeListener('SIGINT', onSignal)
  }
  const seen = new Set()
  const calls = []
  if (fs.existsSync(capFile)) {
    for (const line of fs.readFileSync(capFile, 'utf8').split('\n')) {
      if (!line.trim() || calls.length >= MAX_CALLS) continue
      let c
      try {
        c = parseJSON(line)
      } catch {
        continue
      }
      const key = line
      if (seen.has(key)) continue
      seen.add(key)
      calls.push({ args: c.args || [], kwargs: c.kwargs || {}, origin: 'test' })
    }
  }
  return { calls, status: run ? run.status : null, output: run ? (run.stdout || '') + (run.stderr || '') : '' }
}

module.exports = { captureFromTests, pyInstrument, jsInstrument }

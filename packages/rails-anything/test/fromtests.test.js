'use strict'
// record --from-tests: the original's own test calls become cases; the source is restored.
const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const { ra, copyFixture, PY, FIX } = require('./helpers')

function casesOf(dir) {
  const d = path.join(dir, 'rails', 'port', 'cases')
  return fs.readdirSync(d).flatMap((f) => fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)))
}

test('Python unittest calls are recorded', () => {
  const dir = copyFixture('calc_py')
  ra(dir, 'analyze', '.')
  const r = ra(dir, 'record', '.', 'slugify', '--from-tests', '--no-generate', '--', PY, '-m', 'unittest', '-q')
  assert.strictEqual(r.code, 0, r.out)
  const cases = casesOf(dir)
  assert.deepStrictEqual(cases.map((c) => c.args), [['Hello, World!'], ['Ruby on Rails', '_']])
  assert.ok(cases.every((c) => c.origin === 'test'))
  assert.strictEqual(fs.readFileSync(path.join(dir, 'calc.py'), 'utf8'), fs.readFileSync(path.join(FIX, 'calc_py', 'calc.py'), 'utf8'))
  assert.ok(!fs.existsSync(path.join(dir, 'calc.py.ra-backup')))
})

test('node --test calls are recorded', () => {
  const dir = copyFixture('strings_js')
  ra(dir, 'analyze', '.')
  const r = ra(dir, 'record', '.', 'initials', '--from-tests', '--count', '5', '--', 'node', '--test')
  assert.strictEqual(r.code, 0, r.out)
  const fromTests = casesOf(dir).filter((c) => c.origin === 'test')
  assert.strictEqual(fromTests.length, 2)
  assert.strictEqual(fs.readFileSync(path.join(dir, 'strings.js'), 'utf8'), fs.readFileSync(path.join(FIX, 'strings_js', 'strings.js'), 'utf8'))
})

test('a leftover backup from a crash is restored first', () => {
  const dir = copyFixture('strings_js')
  ra(dir, 'analyze', '.')
  const file = path.join(dir, 'strings.js')
  fs.copyFileSync(file, file + '.ra-backup')
  fs.writeFileSync(file, '// half-instrumented\n' + fs.readFileSync(file, 'utf8'))
  ra(dir, 'record', '.', 'initials', '--from-tests', '--no-generate', '--', 'node', '--test')
  assert.strictEqual(fs.readFileSync(file, 'utf8'), fs.readFileSync(path.join(FIX, 'strings_js', 'strings.js'), 'utf8'))
})

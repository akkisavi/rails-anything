'use strict'
// One unit end to end: analyze, bridge, record, diff, gate, rules (needs python3 and ruby).
const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const { ra, copyFixture, GOOD_PORT, write } = require('./helpers')

const calc = copyFixture('calc_py')
const port = path.join(calc, 'rails', 'app', 'services', 'calc.rb')

test('analyze finds the functions', () => {
  const r = ra(calc, 'analyze', '.', '--json')
  assert.strictEqual(r.code, 0, r.out)
  const plan = JSON.parse(fs.readFileSync(path.join(calc, 'rails', 'port', 'plan.json'), 'utf8'))
  assert.ok(plan.units.some((u) => u.name === 'slugify'))
})

test('bridge writes a stub that gate rejects', () => {
  for (const fn of ['slugify', 'safe_div', 'price_with_tax']) assert.strictEqual(ra(calc, 'bridge', '.', fn).code, 0)
  assert.match(fs.readFileSync(port, 'utf8'), /def self\.slugify\(text, sep = "-"\)/)
  assert.strictEqual(ra(calc, 'record', '.', 'slugify').code, 0)
  const g = ra(calc, 'gate', '.', 'slugify', '--no-lint')
  assert.strictEqual(g.code, 1)
  assert.match(g.out, /fail no stubs/)
})

test('a correct port passes diff and gate', () => {
  fs.writeFileSync(port, GOOD_PORT)
  write('{"fn":"price_with_tax","args":[5,50]}\n{"fn":"price_with_tax","args":[15,50]}\n{"fn":"price_with_tax","args":[100,-1]}\n{"fn":"safe_div","args":[1,0]}\n', calc, 'inputs.jsonl')
  for (const fn of ['safe_div', 'price_with_tax']) assert.strictEqual(ra(calc, 'record', '.', fn, '--inputs', 'inputs.jsonl').code, 0)
  for (const fn of ['slugify', 'safe_div', 'price_with_tax']) {
    const g = ra(calc, 'gate', '.', fn, '--no-lint')
    assert.strictEqual(g.code, 0, g.out)
  }
})

test('diff catches half-up rounding and int vs float', () => {
  fs.writeFileSync(port, GOOD_PORT.replace('.round(half: :even)', '.round').replace('a.fdiv(b)', 'a / b'))
  const d1 = ra(calc, 'diff', '.', 'price_with_tax')
  assert.strictEqual(d1.code, 1)
  assert.match(d1.out, /22 vs 23/)
  assert.strictEqual(ra(calc, 'diff', '.', 'safe_div').code, 1)
  fs.writeFileSync(port, GOOD_PORT)
})

test('gate rejects copied answers and edited recordings', () => {
  fs.writeFileSync(port, GOOD_PORT.replace('text.downcase.scan(/[a-z0-9]+/).join(sep)', 'return "hello-world" if text == "Hello World"\n    text.downcase.scan(/[a-z0-9]+/).join(sep)'))
  const g = ra(calc, 'gate', '.', 'slugify', '--no-lint')
  assert.strictEqual(g.code, 1)
  assert.match(g.out, /fail computes its results/)
  fs.writeFileSync(port, GOOD_PORT)
  const dir = path.join(calc, 'rails', 'port', 'cases')
  fs.appendFileSync(path.join(dir, fs.readdirSync(dir).find((x) => x.includes('slugify'))), '\n')
  assert.match(ra(calc, 'gate', '.', 'slugify', '--no-lint').out, /fail recording untouched/)
})

test('rules are kept', () => {
  ra(calc, 'rules', '.', '--add', 'Prices round half to even')
  assert.match(ra(calc, 'rules', '.').out, /round half to even/)
})

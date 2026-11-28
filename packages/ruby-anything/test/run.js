'use strict'
// End-to-end tests: a Python sample through analyze, bridge, record, diff and gate; a stdlib HTTP
// app through app record and replay; and the comparison helpers. Needs node, python3 and ruby.
// Skips the slow `rails new` front door (set RA_TEST_RAILS=1 to include it).
const assert = require('node:assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const BIN = path.join(__dirname, '..', 'bin', 'ruby-anything.js')
const FIX = path.join(__dirname, 'fixtures')
let passed = 0
let failed = 0

function ra(cwd, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' }, timeout: 600000 })
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }
}

async function test(name, fn) {
  try {
    await fn()
    passed++
    console.log(`ok   ${name}`)
  } catch (e) {
    failed++
    console.log(`FAIL ${name}\n     ${e.message.split('\n').join('\n     ')}`)
  }
}

function copyFixture(name) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `ra-${name}-`))
  fs.cpSync(path.join(FIX, name), dir, { recursive: true })
  return dir
}

const GOOD_PORT = `# frozen_string_literal: true

module Calc
  def self.slugify(text, sep = "-")
    text.downcase.scan(/[a-z0-9]+/).join(sep)
  end

  def self.safe_div(a, b)
    raise ZeroDivisionError, "division by zero" if b.zero?

    a.fdiv(b)
  end

  def self.price_with_tax(cents, percent)
    raise ArgumentError, "percent must be >= 0" if percent.negative?

    (cents * (100 + percent) / 100.0).round(half: :even)
  end
end
`

;(async () => {
  const { compareCase, sameError } = require('../src/units')
  const { htmlText, compareResponse, mergeNoise, matches } = require('../src/app')
  const { parseJSON, canon } = require('../src/util')

  await test('int and float stay apart', () => {
    assert.notStrictEqual(canon(parseJSON('1')), canon(parseJSON('1.0')))
    assert.strictEqual(canon(parseJSON('{"b":1.50,"a":[2]}')), '{"a":[2],"b":1.5}')
  })
  await test('error families map across languages', () => {
    assert.ok(sameError('ValueError', 'ArgumentError'))
    assert.ok(sameError('java.lang.IllegalArgumentException', 'ArgumentError'))
    assert.ok(!sameError('KeyError', 'ArgumentError'))
  })
  await test('compareCase finds the first difference', () => {
    const rec = { outcome: parseJSON('{"kind":"return","value":{"a":[1,2.0]}}'), stdout: '' }
    const got = { outcome: parseJSON('{"kind":"return","value":{"a":[1,2]}}'), stdout: '' }
    const r = compareCase(rec, got)
    assert.strictEqual(r.ok, false)
    assert.match(r.at, /\$\.a\[1\] \(float vs int\)/)
  })
  await test('html text and replay modes', () => {
    const t = htmlText('<html><head><title>Mug</title><style>x{}</style></head><body><h1>Mug</h1><p>Price: 7.99</p></body></html>')
    assert.deepStrictEqual(t, ['Mug', 'Mug', 'Price: 7.99'])
    const rec = { status: 200, type: 'text/html', text: ['Mug', 'Price: 7.99'] }
    assert.strictEqual(compareResponse(rec, { status: 200, type: 'text/html', text: ['Shop', 'Mug', 'Price: 7.99', 'Back'] }, 'text'), null)
    assert.match(compareResponse(rec, { status: 200, type: 'text/html', text: ['Mug'] }, 'text'), /1 text lines missing/)
    assert.match(compareResponse(rec, { status: 500, text: [] }, 'text'), /status 200 vs 500/)
  })
  await test('noise becomes wildcards', () => {
    const m = mergeNoise(parseJSON('{"id":1,"at":"2026-01-01 10:00"}'), parseJSON('{"id":1,"at":"2026-01-01 10:01"}'))
    assert.ok(matches(m, parseJSON('{"id":1,"at":"2026-01-01 11:11"}')))
    assert.ok(!matches(m, parseJSON('{"id":2,"at":"x y"}')))
  })

  const calc = copyFixture('calc_py')
  await test('analyze finds the functions', () => {
    const r = ra(calc, 'analyze', '.', '--json')
    assert.strictEqual(r.code, 0, r.out)
    const plan = JSON.parse(fs.readFileSync(path.join(calc, 'rails', 'port', 'plan.json'), 'utf8'))
    assert.ok(plan.units.some((u) => u.name === 'slugify'))
  })
  await test('bridge writes a stub that gate rejects', () => {
    for (const fn of ['slugify', 'safe_div', 'price_with_tax']) assert.strictEqual(ra(calc, 'bridge', '.', fn).code, 0)
    const stub = fs.readFileSync(path.join(calc, 'rails', 'app', 'services', 'calc.rb'), 'utf8')
    assert.match(stub, /def self\.slugify\(text, sep = "-"\)/)
    assert.strictEqual(ra(calc, 'record', '.', 'slugify').code, 0)
    const g = ra(calc, 'gate', '.', 'slugify', '--no-lint')
    assert.strictEqual(g.code, 1)
    assert.match(g.out, /fail no stubs/)
  })
  await test('a correct port passes diff and gate', () => {
    fs.writeFileSync(path.join(calc, 'rails', 'app', 'services', 'calc.rb'), GOOD_PORT)
    fs.writeFileSync(path.join(calc, 'inputs.jsonl'), '{"fn":"price_with_tax","args":[5,50]}\n{"fn":"price_with_tax","args":[15,50]}\n{"fn":"price_with_tax","args":[100,-1]}\n{"fn":"safe_div","args":[1,0]}\n')
    for (const fn of ['safe_div', 'price_with_tax']) assert.strictEqual(ra(calc, 'record', '.', fn, '--inputs', 'inputs.jsonl').code, 0)
    for (const fn of ['slugify', 'safe_div', 'price_with_tax']) {
      const g = ra(calc, 'gate', '.', fn, '--no-lint')
      assert.strictEqual(g.code, 0, g.out)
    }
  })
  await test('diff catches half-up rounding and int vs float', () => {
    const f = path.join(calc, 'rails', 'app', 'services', 'calc.rb')
    fs.writeFileSync(f, GOOD_PORT.replace('.round(half: :even)', '.round').replace('a.fdiv(b)', 'a / b'))
    const d1 = ra(calc, 'diff', '.', 'price_with_tax')
    assert.strictEqual(d1.code, 1)
    assert.match(d1.out, /22 vs 23/)
    const d2 = ra(calc, 'diff', '.', 'safe_div')
    assert.strictEqual(d2.code, 1, d2.out)
    fs.writeFileSync(f, GOOD_PORT)
  })
  await test('gate rejects copied answers and edited recordings', () => {
    const f = path.join(calc, 'rails', 'app', 'services', 'calc.rb')
    const cheat = GOOD_PORT.replace('text.downcase.scan(/[a-z0-9]+/).join(sep)', 'return "hello-world" if text == "Hello World"\n    text.downcase.scan(/[a-z0-9]+/).join(sep)')
    fs.writeFileSync(f, cheat)
    const g = ra(calc, 'gate', '.', 'slugify', '--no-lint')
    assert.strictEqual(g.code, 1)
    assert.match(g.out, /fail computes its results/)
    fs.writeFileSync(f, GOOD_PORT)
    const cases = fs.readdirSync(path.join(calc, 'rails', 'port', 'cases')).find((x) => x.includes('slugify'))
    const cf = path.join(calc, 'rails', 'port', 'cases', cases)
    fs.appendFileSync(cf, '\n')
    assert.match(ra(calc, 'gate', '.', 'slugify', '--no-lint').out, /fail recording untouched/)
  })
  await test('rules are kept', () => {
    ra(calc, 'rules', '.', '--add', 'Prices round half to even')
    assert.match(ra(calc, 'rules', '.').out, /round half to even/)
  })

  const shop = copyFixture('shop_py')
  await test('app record and replay against the original', () => {
    ra(shop, 'analyze', '.')
    const inputs = path.join(shop, 'rails', 'port', 'app-cases', 'inputs.jsonl')
    fs.mkdirSync(path.dirname(inputs), { recursive: true })
    fs.writeFileSync(inputs, ['/products/2', '/products/99', '/api/products/1', '/api/quote?cents=1250', '/api/quote?cents=abc', '/old-shop'].map((p) => JSON.stringify({ method: 'GET', path: p })).join('\n') + '\n')
    const py = process.platform === 'win32' ? 'python' : 'python3'
    const r = ra(shop, 'app', 'record', '.', '--http', '--inputs', inputs, '--', py, 'app.py')
    assert.strictEqual(r.code, 0, r.out)
    assert.match(r.out, /7 HTTP cases/)
    const rp = ra(shop, 'app', 'replay', '.', '--original')
    assert.strictEqual(rp.code, 0, rp.out)
    assert.match(rp.out, /7\/7 match/)
  })
  await test('go writes the next task', () => {
    const r = ra(shop, 'go')
    assert.strictEqual(r.code, 0, r.out)
    assert.match(r.out, /stage: grill the user/)
  })
  if (process.env.RA_TEST_RAILS) {
    await test('front door proxies everything (rails new)', () => {
      assert.strictEqual(ra(shop, 'app', 'front-door', '.').code, 0)
      const rp = ra(shop, 'app', 'replay', '.')
      assert.match(rp.out, /7\/7 match/)
      assert.match(rp.out, /fallback rate: 7\/7/)
    })
  }

  console.log(`\n${passed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
})()

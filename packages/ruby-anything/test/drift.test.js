'use strict'
// --pin-clock and drift.
const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const { ra, copyFixture, write } = require('./helpers')

const CLOCK_RB = `# frozen_string_literal: true

module Clock
  def self.greeting(name)
    hour = Time.now.hour
    part = if hour < 12 then "morning" elsif hour < 18 then "afternoon" else "evening" end
    "Good #{part}, #{name}! Today is #{Date.today.iso8601}."
  end

  def self.age_seconds(epoch)
    Time.now.to_i - epoch
  end
end
`

test('--pin-clock: the original and the port see the same instant', () => {
  const dir = copyFixture('clock_py')
  ra(dir, 'analyze', '.')
  for (const fn of ['greeting', 'age_seconds']) ra(dir, 'bridge', '.', fn)
  write('{"fn":"greeting","args":["Ada"]}\n{"fn":"age_seconds","args":[1767000000]}\n', dir, 'in.jsonl')
  for (const fn of ['greeting', 'age_seconds']) assert.strictEqual(ra(dir, 'record', '.', fn, '--pin-clock', '--count', '3', '--inputs', 'in.jsonl').code, 0)
  const cases = fs.readFileSync(path.join(dir, 'rails', 'port', 'cases', 'clock_py_clock_greeting.jsonl'), 'utf8')
  assert.match(cases, /Good morning, Ada! Today is 2026-01-01\./)
  fs.writeFileSync(path.join(dir, 'rails', 'app', 'services', 'clock.rb'), CLOCK_RB)
  for (const fn of ['greeting', 'age_seconds']) {
    const d = ra(dir, 'diff', '.', fn)
    assert.strictEqual(d.code, 0, d.out)
  }
})

test('drift: nothing changed, then an upstream change is reported', () => {
  const dir = copyFixture('calc_py')
  ra(dir, 'analyze', '.')
  for (const fn of ['slugify', 'price_with_tax']) {
    ra(dir, 'bridge', '.', fn)
    ra(dir, 'record', '.', fn)
  }
  const same = ra(dir, 'drift', '.')
  assert.strictEqual(same.code, 0, same.out)
  const calc = path.join(dir, 'calc.py')
  fs.writeFileSync(calc, fs.readFileSync(calc, 'utf8').replace('text.lower()', 'text'))
  const r = ra(dir, 'drift', '.')
  assert.strictEqual(r.code, 1)
  assert.match(r.out, /drift {2}calc\.py:calc\.slugify: \d+\/40 recorded cases now answer differently/)
  assert.match(r.out, /same {3}calc\.py:calc\.price_with_tax \(\d+ cases\), but its file was edited/)
})

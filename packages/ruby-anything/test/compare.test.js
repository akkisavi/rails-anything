'use strict'
// Pure helpers: number kinds, error families, response and noise comparison.
const test = require('node:test')
const assert = require('node:assert')
const { compareCase, sameError } = require('../src/units')
const { htmlText, compareResponse, mergeNoise, matches } = require('../src/app')
const { parseJSON, canon } = require('../src/util')

test('int and float stay apart', () => {
  assert.notStrictEqual(canon(parseJSON('1')), canon(parseJSON('1.0')))
  assert.strictEqual(canon(parseJSON('{"b":1.50,"a":[2]}')), '{"a":[2],"b":1.5}')
})

test('exact doubles from different harnesses compare equal', () => {
  assert.strictEqual(canon(parseJSON('4611686018427387904.0')), canon({ $float: '4.611686018427388e+18' }))
})

test('error families map across languages', () => {
  assert.ok(sameError('ValueError', 'ArgumentError'))
  assert.ok(sameError('java.lang.IllegalArgumentException', 'ArgumentError'))
  assert.ok(!sameError('KeyError', 'ArgumentError'))
})

test('compareCase names the first difference', () => {
  const rec = { outcome: parseJSON('{"kind":"return","value":{"a":[1,2.0]}}'), stdout: '' }
  const got = { outcome: parseJSON('{"kind":"return","value":{"a":[1,2]}}'), stdout: '' }
  const r = compareCase(rec, got)
  assert.strictEqual(r.ok, false)
  assert.match(r.at, /\$\.a\[1\] \(float vs int\)/)
})

test('html text and replay modes', () => {
  const t = htmlText('<html><head><title>Mug</title><style>x{}</style></head><body><h1>Mug</h1><p>Price: 7.99</p></body></html>')
  assert.deepStrictEqual(t, ['Mug', 'Mug', 'Price: 7.99'])
  const rec = { status: 200, type: 'text/html', text: ['Mug', 'Price: 7.99'] }
  assert.strictEqual(compareResponse(rec, { status: 200, type: 'text/html', text: ['Shop', 'Mug', 'Price: 7.99', 'Back'] }, 'text'), null)
  assert.match(compareResponse(rec, { status: 200, type: 'text/html', text: ['Mug'] }, 'text'), /1 text lines missing/)
  assert.match(compareResponse(rec, { status: 500, text: [] }, 'text'), /status 200 vs 500/)
})

test('noise becomes wildcards, word by word', () => {
  const m = mergeNoise(parseJSON('{"id":1,"at":"2026-01-01 10:00"}'), parseJSON('{"id":1,"at":"2026-01-01 10:01"}'))
  assert.ok(matches(m, parseJSON('{"id":1,"at":"2026-01-01 11:11"}')))
  assert.ok(!matches(m, parseJSON('{"id":2,"at":"x y"}')))
})

test('side effects are compared', () => {
  const rec = { status: 201, json: {}, effects: [{ kind: 'smtp', to: ['a@x.io'], subject: 'Hi', body: 'x' }] }
  assert.match(compareResponse(rec, { status: 201, json: {} }, 'text'), /1 side effects expected/)
  assert.match(compareResponse(rec, { status: 201, json: {}, effects: [{ kind: 'smtp', to: ['b@x.io'], subject: 'Hi', body: 'x' }] }, 'text'), /side effect 1/)
  assert.strictEqual(compareResponse(rec, { status: 201, json: {}, effects: rec.effects }, 'text'), null)
})

'use strict'
// Whole app over HTTP: record, replay against the original, side effects, go.
const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const { ra, copyFixture, PY } = require('./helpers')

test('app record and replay against the original', () => {
  const shop = copyFixture('shop_py')
  ra(shop, 'analyze', '.')
  const inputs = path.join(shop, 'rails', 'port', 'app-cases', 'inputs.jsonl')
  fs.mkdirSync(path.dirname(inputs), { recursive: true })
  fs.writeFileSync(inputs, ['/products/2', '/products/99', '/api/products/1', '/api/quote?cents=1250', '/api/quote?cents=abc', '/old-shop'].map((p) => JSON.stringify({ method: 'GET', path: p })).join('\n') + '\n')
  const r = ra(shop, 'app', 'record', '.', '--http', '--inputs', inputs, '--', PY, 'app.py')
  assert.strictEqual(r.code, 0, r.out)
  assert.match(r.out, /7 HTTP cases/)
  const rp = ra(shop, 'app', 'replay', '.', '--original')
  assert.strictEqual(rp.code, 0, rp.out)
  assert.match(rp.out, /7\/7 match/)
  const g = ra(shop, 'go')
  assert.strictEqual(g.code, 0, g.out)
  assert.match(g.out, /stage: grill the user/)
})

const FX = ['--effect-env', 'PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port', '--db-dump', `${PY} dump.py`, '--db-reset', `${PY} reset.py`]

test('side effects: payment call, email and database rows are recorded and checked', () => {
  const dir = copyFixture('orders_py')
  const r = ra(dir, 'app', 'record', '.', '--http', '--no-discover', '--inputs', 'inputs.jsonl', ...FX, '--', PY, 'app.py')
  assert.strictEqual(r.code, 0, r.out)
  const c = JSON.parse(fs.readFileSync(path.join(dir, 'rails', 'port', 'app-cases', 'http', '001-create_order.json'), 'utf8'))
  assert.deepStrictEqual(c.response.effects.map((e) => e.kind), ['http', 'smtp'])
  assert.deepStrictEqual(c.response.effects[0].body, { amount: 1250, currency: 'usd' })
  assert.strictEqual(c.response.effects[1].subject, 'Receipt for order 1')
  assert.ok(c.response.db.some((l) => l.includes("'ada@example.com',1250")))
  assert.match(ra(dir, 'app', 'replay', '.', '--original').out, /3\/3 match/)

  // a port that forgets the email, or charges the wrong amount, fails
  const app = path.join(dir, 'app.py')
  const src = fs.readFileSync(app, 'utf8')
  fs.writeFileSync(app, src.replace('            s.send_message(msg)', '            pass'))
  assert.match(ra(dir, 'app', 'replay', '.', '--original').out, /2 side effects expected .* got 1/)
  fs.writeFileSync(app, src.replace('"amount": body["cents"]', '"amount": body["cents"] + 1'))
  assert.match(ra(dir, 'app', 'replay', '.', '--original').out, /side effect 1 \(http POST \/charges\) differs/)
})

if (process.env.RA_TEST_RAILS) {
  test('front door proxies everything (rails new, slow)', () => {
    const shop = copyFixture('shop_py')
    ra(shop, 'app', 'record', '.', '--http', '--', PY, 'app.py')
    assert.strictEqual(ra(shop, 'app', 'front-door', '.').code, 0)
    const rp = ra(shop, 'app', 'replay', '.')
    assert.match(rp.out, /fallback rate: (\d+)\/\1/)
  })
}

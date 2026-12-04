const test = require('node:test')
const assert = require('node:assert')
const { initials } = require('./strings')

test('initials', () => {
  assert.strictEqual(initials('Ada Lovelace'), 'AL')
  assert.strictEqual(initials('grace brewster murray hopper', 3), 'GBM')
})

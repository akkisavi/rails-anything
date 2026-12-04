'use strict'
// Whole CLI apps: record (exit code, stdout, stderr, files written, stdin), front door, wire, lift.
// Uses a stub Rails environment so the test does not need `rails new`.
const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const { ra, copyFixture, PY } = require('./helpers')

const TODO_RB = fs.readFileSync(path.join(__dirname, 'fixtures', 'todo_cli_port.rb'), 'utf8')

function recorded() {
  const dir = copyFixture('todo_cli')
  const r = ra(dir, 'app', 'record', '.', '--cli', '--inputs', 'cli.jsonl', '--', PY, 'todo.py')
  assert.strictEqual(r.code, 0, r.out)
  return dir
}

function stubRails(dir) {
  fs.mkdirSync(path.join(dir, 'rails', 'config'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'rails', 'Gemfile'), '')
  fs.writeFileSync(path.join(dir, 'rails', 'config', 'environment.rb'), 'require "json"\nDir[File.join(__dir__, "..", "app", "cli", "*.rb")].sort.each { |f| require f }\n')
}

test('CLI record: exit codes, output, stdin and files, without touching the checkout', () => {
  const dir = recorded()
  const add = JSON.parse(fs.readFileSync(path.join(dir, 'rails', 'port', 'app-cases', 'cli', '003-add.json'), 'utf8'))
  assert.strictEqual(add.output.code, 0)
  assert.deepStrictEqual(add.output.stdout, ['added #1'])
  assert.strictEqual(add.output.files[0].path, 'todos.json')
  const imp = JSON.parse(fs.readFileSync(path.join(dir, 'rails', 'port', 'app-cases', 'cli', '005-import.json'), 'utf8'))
  assert.deepStrictEqual(imp.output.stdout, ['imported 2'])
  assert.ok(!fs.existsSync(path.join(dir, 'todos.json')), 'runs happen in a throwaway copy')
  const rp = ra(dir, 'app', 'replay', '.', '--original')
  assert.strictEqual(rp.code, 0, rp.out)
  assert.match(rp.out, /6\/6 match/)
})

test('CLI front door: fallback, wire, catch a wrong exit code, lift', () => {
  const dir = recorded()
  stubRails(dir)
  assert.strictEqual(ra(dir, 'app', 'front-door', '.', '--skip-new', '--no-daisyui').code, 0)
  let rp = ra(dir, 'app', 'replay', '.')
  assert.match(rp.out, /6\/6 match/)
  assert.match(rp.out, /fallback rate: 6\/6/)
  assert.match(ra(dir, 'app', 'lift', '.').out, /lift refused/)

  assert.strictEqual(ra(dir, 'app', 'wire', '.', 'todo', '--command', '*').code, 0)
  const port = path.join(dir, 'rails', 'app', 'cli', 'todo.rb')
  fs.writeFileSync(port, TODO_RB.replace('return 1', 'return 3'))
  rp = ra(dir, 'app', 'replay', '.')
  assert.strictEqual(rp.code, 1)
  assert.match(rp.out, /exit code 1 vs 3/)

  fs.writeFileSync(port, TODO_RB)
  rp = ra(dir, 'app', 'replay', '.')
  assert.strictEqual(rp.code, 0, rp.out)
  assert.match(rp.out, /fallback rate: 0\/6/)
  const lift = ra(dir, 'app', 'lift', '.')
  assert.strictEqual(lift.code, 0, lift.out)
  assert.strictEqual(JSON.parse(fs.readFileSync(path.join(dir, 'rails', 'config', 'rails_anything.yml'), 'utf8')).lifted, true)
})

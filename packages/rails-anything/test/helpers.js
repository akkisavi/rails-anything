'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const BIN = path.join(__dirname, '..', 'bin', 'rails-anything.js')
const FIX = path.join(__dirname, 'fixtures')
const PY = process.platform === 'win32' ? 'python' : 'python3'

function ra(cwd, ...args) {
  const r = spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' }, timeout: 600000 })
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }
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

const read = (...p) => fs.readFileSync(path.join(...p), 'utf8')
const write = (text, ...p) => fs.writeFileSync(path.join(...p), text)

module.exports = { ra, copyFixture, GOOD_PORT, PY, read, write, FIX }

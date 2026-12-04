// Copies PortPilot's language adapters (the recorders) into the package before publishing.
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const from = path.resolve(__dirname, '..', '..', '..', 'adapters')
const to = path.resolve(__dirname, '..', 'adapters')
fs.rmSync(to, { recursive: true, force: true })
for (const dir of ['python', 'node', 'polyglot']) {
  fs.cpSync(path.join(from, dir), path.join(to, dir), {
    recursive: true,
    filter: (src) => !/node_modules|__pycache__/.test(src),
  })
}
console.log(`adapters copied to ${to}`)

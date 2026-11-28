#!/usr/bin/env node
'use strict'
require('../src/cli').main(process.argv.slice(2)).then(
  (code) => process.exit(code || 0),
  (err) => {
    console.error(`ruby-anything: ${err && err.message ? err.message : err}`)
    if (process.env.RUBY_ANYTHING_DEBUG) console.error(err && err.stack)
    process.exit(1)
  },
)

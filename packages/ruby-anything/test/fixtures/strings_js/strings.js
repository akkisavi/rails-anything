'use strict'

function initials(name, max = 2) {
  if (typeof name !== 'string') throw new TypeError('name must be a string')
  return name.split(/\s+/).filter(Boolean).slice(0, max).map((w) => w[0].toUpperCase()).join('')
}

module.exports = { initials }

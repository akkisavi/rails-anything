import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { WEBSITE_ROOT } from './md-include.mjs'

function findBinary() {
  return process.argv[2] ?? process.env.RUBY_ANYTHING_BIN ?? join(WEBSITE_ROOT, '..', 'packages', 'ruby-anything', 'bin', 'ruby-anything.js')
}

function run(bin, args) {
  const r = spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', timeout: 20000 })
  if (r.status !== 0) throw new Error(`${bin} ${args.join(' ')} failed: ${r.stderr || r.error}`)
  return r.stdout
}

function subcommands(help) {
  const section = help.split(/^Commands:\n/m)[1]?.split(/\n\n/)[0] ?? ''
  return section
    .split('\n')
    .map((l) => /^ {2}([a-z][a-z-]*)\s/.exec(l)?.[1])
    .filter((c) => c && c !== 'help')
}

const bin = findBinary()
const version = run(bin, ['--version']).trim().replace(/^ruby-anything\s+/, '')
// The Node CLI prints one help page for every command.
const commands = [{ command: '', help: run(bin, ['--help']) }]
const out = join(WEBSITE_ROOT, 'content', 'cli-help.json')
writeFileSync(out, JSON.stringify({ version, commands }, null, 2) + '\n')
console.log(`cli-help: ${commands.length} commands from ${bin} (${version}) -> ${out}`)

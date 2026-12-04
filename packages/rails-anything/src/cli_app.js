'use strict'
// Whole CLI apps: record what each invocation does (exit code, stdout, stderr, files written),
// put a Ruby front door in front of the original (rails/bin/<name>: ported commands run in Rails,
// the rest exec the original), wire commands one at a time, replay, lift.
//
//   rails-anything app record <repo> --cli --inputs cli.jsonl -- python tool.py
//   cli.jsonl: {"name": "...", "args": ["export", "--csv"], "stdin": "...", "env": {"K": "v"}}
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const crypto = require('node:crypto')
const { spawnSync } = require('node:child_process')
const { IS_WIN, readJSON, writeJSON, writeFile, slug, camel, canon, relTo, green, red, yellow, bold, dim } = require('./util')

const HEAVY = new Set(['node_modules', 'vendor', '.venv', 'venv', '.git', 'target', '.gradle', 'bin', 'obj'])
const SKIP = new Set(['rails', '.ra-runs'])

// A throwaway copy of the repo to run one invocation in. Heavy folders are linked, not copied.
function sandboxCopy(root) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ra-cli-'))
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue
    const from = path.join(root, e.name)
    const to = path.join(dir, e.name)
    if (e.isDirectory() && HEAVY.has(e.name)) {
      try {
        fs.symlinkSync(from, to, IS_WIN ? 'junction' : 'dir')
      } catch {
        fs.cpSync(from, to, { recursive: true })
      }
    } else fs.cpSync(from, to, { recursive: true })
  }
  return dir
}

function snapshot(dir) {
  const out = {}
  const walk = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (HEAVY.has(e.name) || SKIP.has(e.name) || e.name === '__pycache__') continue
      const p = path.join(d, e.name)
      const r = rel ? `${rel}/${e.name}` : e.name
      if (e.isDirectory()) walk(p, r)
      else if (e.isFile()) out[r] = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')
    }
  }
  walk(dir, '')
  return out
}

function fileChanges(dir, before) {
  const after = snapshot(dir)
  const out = []
  for (const [p, sha] of Object.entries(after)) {
    if (before[p] === sha) continue
    const buf = fs.readFileSync(path.join(dir, p))
    const text = buf.length <= 65536 && !buf.includes(0) ? buf.toString('utf8').replace(/\r\n/g, '\n').split('\n') : null
    out.push({ path: p, status: before[p] ? 'changed' : 'added', ...(text ? { text } : { sha256: sha }) })
  }
  for (const p of Object.keys(before)) if (!(p in after)) out.push({ path: p, status: 'deleted' })
  return out.sort((x, y) => (x.path < y.path ? -1 : 1))
}

const lines = (s) => String(s || '').replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').filter((l, i, a) => a.length > 1 || l !== '')

// Runs `command + input.args` in a fresh copy of the repo.
function invoke(root, command, input, extraEnv = {}) {
  const dir = sandboxCopy(root)
  try {
    const before = snapshot(dir)
    const argv = [...command, ...(input.args || [])]
    const r = spawnSync(argv[0], argv.slice(1), {
      cwd: dir,
      input: input.stdin || '',
      encoding: 'utf8',
      env: { ...process.env, ...extraEnv, ...(input.env || {}) },
      shell: IS_WIN,
      timeout: 120000,
      maxBuffer: 64 << 20,
    })
    if (r.error && r.error.code === 'ETIMEDOUT') return { code: null, stdout: [], stderr: ['timed out after 120s'], files: [] }
    return { code: r.status, stdout: lines(r.stdout), stderr: lines(r.stderr), files: fileChanges(dir, before) }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

function cliDir(L) {
  return path.join(L.appCases, 'cli')
}

function cliCases(L) {
  const d = cliDir(L)
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.json')).sort().map((f) => readJSON(path.join(d, f))) : []
}

// ------------------------------------------------------------------ record
function recordCli(L, a, s, mergeNoise) {
  if (!a.inputs) throw new Error('usage: rails-anything app record <repo> --cli --inputs cli.jsonl -- <command that runs the original>\n  cli.jsonl: {"name", "args": [...], "stdin", "env"} per line')
  const inputs = fs.readFileSync(path.resolve(a.inputs), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
  const dir = cliDir(L)
  fs.rmSync(dir, { recursive: true, force: true })
  const noisy = []
  inputs.forEach((input, i) => {
    const first = invoke(L.root, a.rest, input)
    const second = invoke(L.root, a.rest, input)
    const output = mergeNoise(first, second)
    if (canon(first) !== canon(second)) noisy.push(input.name || (input.args || []).join(' '))
    const name = `${String(i + 1).padStart(3, '0')}-${slug(input.name || (input.args || []).join(' ') || 'no-args').slice(0, 50)}`
    writeFile(path.join(dir, `${name}.json`), JSON.stringify({ name, kind: 'cli', input: { args: input.args || [], stdin: input.stdin || '', env: input.env || {} }, output }, null, 2) + '\n')
    console.log(`  ${[...a.rest, ...(input.args || [])].join(' ')} -> exit ${first.code}${first.files.length ? dim(`  (${first.files.length} files written)`) : ''}`)
  })
  s.kind = 'cli'
  s.original = a.rest
  s.cli_name = s.cli_name || a.name || slug(path.basename(L.root)) || 'app'
  if (a.ignoreStderr) s.ignore_stderr = true
  writeJSON(L.settings, s)
  console.log(`${inputs.length} CLI cases -> ${relTo(L.root, dir)}`)
  if (noisy.length) console.log(yellow(`${noisy.length} invocations changed between two runs: [..] wildcards were added (${noisy.slice(0, 5).join(', ')})`))
  console.log(`next: rails-anything app replay ${relTo(process.cwd(), L.root) || '.'} --original   (the original must pass 100%)`)
  return 0
}

// ------------------------------------------------------------------ compare / replay
function compareCli(rec, got, matches, s) {
  if (rec.code !== got.code) return `exit code ${rec.code} vs ${got.code}`
  if (!matches(rec.stdout, got.stdout)) {
    const i = rec.stdout.findIndex((l, k) => !matches(l, got.stdout[k] ?? null))
    return `stdout line ${i + 1}: ${JSON.stringify(rec.stdout[i] ?? '(end)').slice(0, 80)} vs ${JSON.stringify(got.stdout[i] ?? '(end)').slice(0, 80)}`
  }
  if (!s.ignore_stderr && !matches(rec.stderr, got.stderr)) return `stderr differs: ${JSON.stringify(got.stderr.slice(0, 2)).slice(0, 120)}`
  if (!matches(rec.files, got.files)) {
    const want = rec.files.map((f) => `${f.status} ${f.path}`)
    const have = got.files.map((f) => `${f.status} ${f.path}`)
    return canon(want) !== canon(have) ? `files written: expected [${want.join(', ')}], got [${have.join(', ')}]` : `contents of ${rec.files.find((f, k) => !matches(f, got.files[k])).path} differ`
  }
  return null
}

function config(L) {
  return readJSON(path.join(L.rails, 'config', 'rails_anything.yml'), null)
}

function wiredCommand(cfg, args) {
  if (!cfg) return null
  const cmd = args[0]
  const cmds = cfg.commands || []
  return cmds.find((w) => w.command === cmd) || (cmds.find((w) => w.command === '*') && !cmds.some((w) => w.command === cmd) ? cmds.find((w) => w.command === '*') : null)
}

function fallbackCli(L, cases) {
  const cfg = config(L)
  if (cfg && cfg.lifted) return { fallback: 0, total: cases.length, names: [] }
  const fb = cases.filter((c) => !wiredCommand(cfg, c.input.args))
  return { fallback: fb.length, total: cases.length, names: fb.map((c) => c.name) }
}

function replayCli(L, a, s, cases, matches) {
  let command
  if (a.original) command = s.original
  else if (a.build) command = String(a.build).split(' ')
  else {
    const script = path.join(L.rails, 'bin', s.cli_name)
    if (!fs.existsSync(script)) throw new Error(`no CLI front door: rails-anything app front-door ${relTo(process.cwd(), L.root) || '.'}`)
    command = ['ruby', script]
  }
  const env = a.noOriginal ? { RAILS_ANYTHING_NO_FALLBACK: '1' } : {}
  return cases
    .filter((c) => !a.case || c.name.includes(a.case))
    .map((c) => {
      const got = invoke(L.root, command, c.input, env)
      const why = compareCli(c.output, got, matches, s)
      return { name: c.name, ok: !why, why, request: [s.cli_name, ...c.input.args].join(' ') }
    })
}

// ------------------------------------------------------------------ front door
const CLI_FRONT_DOOR = (name) => `#!/usr/bin/env ruby
# frozen_string_literal: true

# rails-anything front door for the ${name} CLI. Commands listed in config/rails_anything.yml run
# here, in Ruby (app/cli/<unit>.rb, Cli::<Unit>.call(argv) returning the exit code); every other
# invocation execs the original. Kill switch: RAILS_ANYTHING_UNIT_<NAME>=original.
# \`rails-anything app lift\` sets lifted: true once nothing falls back.
require "json"

ROOT = File.expand_path("..", __dir__)
cfg = JSON.parse(File.read(File.join(ROOT, "config", "rails_anything.yml"))) rescue {}
commands = Array(cfg["commands"])
entry = commands.find { |c| c["command"] == ARGV.first } ||
        (commands.find { |c| c["command"] == "*" } unless commands.any? { |c| c["command"] == ARGV.first })
entry = nil if entry && ENV["RAILS_ANYTHING_UNIT_#{entry['unit'].upcase.gsub(/[^A-Z0-9]/, '_')}"] == "original"

if entry
  ENV["RAILS_ENV"] ||= "development"
  require File.join(ROOT, "config", "environment")
  unit = entry["unit"].split("_").map(&:capitalize).join
  status = Object.const_get("Cli::#{unit}").call(ARGV.dup)
  $stdout.flush
  exit(status.is_a?(Integer) ? status : 0)
elsif cfg["lifted"] || ENV["RAILS_ANYTHING_NO_FALLBACK"]
  warn "${name}: unknown command #{ARGV.first.inspect}"
  exit 64
else
  exec(*Array(cfg["original"]), *ARGV)
end
`

function frontDoorCli(L, s) {
  const name = s.cli_name || 'app'
  const script = path.join(L.rails, 'bin', name)
  writeFile(script, CLI_FRONT_DOOR(name))
  try {
    fs.chmodSync(script, 0o755)
  } catch {}
  const cfgFile = path.join(L.rails, 'config', 'rails_anything.yml')
  const cfg = readJSON(cfgFile, null) || { commands: [] }
  cfg.original = s.original
  writeJSON(cfgFile, cfg) // JSON is valid YAML
  writeFile(
    path.join(L.rails, 'app', 'cli', '.keep'),
    '',
  )
  console.log(`CLI front door: ${relTo(process.cwd(), script)} runs wired commands in Ruby and execs the original for the rest.`)
}

function wireCommand(L, unit, command, remove) {
  const cfgFile = path.join(L.rails, 'config', 'rails_anything.yml')
  const cfg = readJSON(cfgFile, null)
  if (!cfg) throw new Error(`no CLI front door: rails-anything app front-door ${relTo(process.cwd(), L.root) || '.'}`)
  cfg.commands = (cfg.commands || []).filter((c) => c.command !== command)
  if (!remove) cfg.commands.push({ command, unit: slug(unit) })
  writeJSON(cfgFile, cfg)
  const klass = camel(slug(unit))
  const file = path.join(L.rails, 'app', 'cli', `${slug(unit)}.rb`)
  if (!remove && !fs.existsSync(file)) {
    writeFile(file, `# frozen_string_literal: true\n\n# \`${command === '*' ? '(default command)' : command}\` of the original CLI. Return the exit code.\nmodule Cli\n  class ${klass}\n    def self.call(argv)\n      raise NotImplementedError, "port the ${command} command"\n    end\n  end\nend\n`)
    console.log(`created ${relTo(L.root, file)}: Cli::${klass}.call(argv)`)
  }
  return cfg
}

function liftCli(L) {
  const cfgFile = path.join(L.rails, 'config', 'rails_anything.yml')
  const cfg = readJSON(cfgFile, {})
  cfg.lifted = true
  delete cfg.original
  writeJSON(cfgFile, cfg)
}

module.exports = { recordCli, replayCli, frontDoorCli, wireCommand, fallbackCli, liftCli, cliCases, compareCli, invoke }

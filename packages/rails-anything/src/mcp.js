'use strict'
// MCP server over stdio (JSON-RPC 2.0, newline-delimited). Every tool runs the same code as the
// CLI command of the same name and returns its output.
const path = require('node:path')
const { spawn } = require('node:child_process')
const { PKG } = require('./util')

const repo = { type: 'string', description: 'Path to the repository being migrated (default: current directory)' }
const unit = { type: 'string', description: 'Unit id from rails/port/plan.json, e.g. "src/pricing.py:discount"' }
const flags = { type: 'array', items: { type: 'string' }, description: 'Extra CLI flags, e.g. ["--json"]' }

const TOOLS = [
  ['go', 'Move the whole-app migration to its next stage and write rails/port/TASK.md. Pass the command that starts the original app.', { repo, command: { type: 'array', items: { type: 'string' }, description: 'Command that starts the original (reads PORT or uses {port})' }, flags }, (a) => ['go', ...(a.repo ? ['--repo', a.repo] : []), ...(a.flags || []), ...(a.command?.length ? ['--', ...a.command] : [])]],
  ['status', 'Where the migration stopped: stage, next step, current TASK.md, open units, fallback rate and the files to read first. Read-only; call it first in a new session.', { repo }, (a) => ['status', a.repo || '.', '--json']],
  ['analyze', 'Plan the migration: languages, frameworks, routes, templates, functions in waves, dependencies with Rails equivalents, and the decisions to settle with the user.', { repo, flags }, (a) => ['analyze', a.repo || '.', '--json', ...(a.flags || [])]],
  ['bridge', 'Create the Ruby skeleton for one unit (app/services) and its TASK.md.', { repo, unit, flags }, (a) => ['bridge', a.repo || '.', a.unit, ...(a.flags || [])]],
  ['record', "Run the original unit on generated edge cases (plus --inputs) and save its behavior to rails/port/cases.", { repo, unit, flags }, (a) => ['record', a.repo || '.', a.unit, ...(a.flags || [])]],
  ['diff', 'Replay the recorded cases against the Ruby port; must be N/N.', { repo, unit, flags }, (a) => ['diff', a.repo || '.', a.unit, '--json', ...(a.flags || [])]],
  ['gate', 'Done means gate passes: recording untouched, no stubs, no copied answers, error paths covered, tests kept, every case matching. Use flags ["--app"] for the whole app.', { repo, unit, flags }, (a) => ['gate', a.repo || '.', ...(a.unit ? [a.unit] : []), '--json', ...(a.flags || [])]],
  ['rules', 'List the behavior rules the user corrected (follow them all), or add one with flags ["--add", "<rule>"].', { repo, flags }, (a) => ['rules', a.repo || '.', ...(a.flags || [])]],
  ['app_record', 'Record the whole original app over HTTP. command starts it.', { repo, command: { type: 'array', items: { type: 'string' } }, flags }, (a) => ['app', 'record', a.repo || '.', '--http', ...(a.flags || []), '--', ...(a.command || [])]],
  ['app_replay', 'Replay every recorded HTTP case against Rails (front door included) or, with ["--original"], the original.', { repo, flags }, (a) => ['app', 'replay', a.repo || '.', '--json', ...(a.flags || [])]],
  ['app_front_door', 'Create the Rails 8 app (Hotwire, Tailwind, daisyUI) that proxies every route not ported yet to the original.', { repo, flags }, (a) => ['app', 'front-door', a.repo || '.', ...(a.flags || [])]],
  ['app_wire', 'Mark a route as answered by Rails (stops proxying it).', { repo, unit: { type: 'string', description: 'Unit name, used for the kill switch' }, route: { type: 'string', description: 'e.g. "GET /users/:id"' }, flags }, (a) => ['app', 'wire', a.repo || '.', a.unit, '--route', a.route, ...(a.flags || [])]],
  ['app_status', 'Measured state: fallback rate, wired routes, units done, routes left. Writes rails/port/PORT_MAP.md.', { repo, flags }, (a) => ['app', 'status', a.repo || '.', '--json', '--write', ...(a.flags || [])]],
  ['app_lift', 'Remove the front door once nothing falls back and every gate passes.', { repo, flags }, (a) => ['app', 'lift', a.repo || '.', ...(a.flags || [])]],
  ['doctor', 'Check the runtimes (Ruby, Rails, and each source language) and print the fix for each missing one.', { flags }, (a) => ['doctor', ...(a.flags || [])]],
]

function runCli(args, cwd) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(PKG, 'bin', 'rails-anything.js'), ...args], { cwd, env: { ...process.env, NO_COLOR: '1' } })
    let out = ''
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (out += d))
    child.on('close', (code) => resolve({ code, out }))
  })
}

async function cmdMcp() {
  const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n')
  let buf = ''
  process.stdin.setEncoding('utf8')
  process.stdin.on('data', async (chunk) => {
    buf += chunk
    let i
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim()
      buf = buf.slice(i + 1)
      if (!line) continue
      let msg
      try {
        msg = JSON.parse(line)
      } catch {
        continue
      }
      handle(msg).then((res) => res && send(res))
    }
  })
  async function handle(msg) {
    const { id, method, params } = msg
    if (method === 'initialize') {
      return { jsonrpc: '2.0', id, result: { protocolVersion: params?.protocolVersion || '2024-11-05', capabilities: { tools: {}, prompts: {} }, serverInfo: { name: 'rails-anything', version: require('../package.json').version }, instructions: 'Migrate an app to Ruby on Rails (Hotwire, Tailwind, daisyUI) one piece at a time, checked against the original. Load the rails-anything skill. In a new session call the status tool first to see where the migration stopped; otherwise start with the go tool.' } }
    }
    if (method === 'notifications/initialized' || id === undefined) return null
    if (method === 'ping') return { jsonrpc: '2.0', id, result: {} }
    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS.map(([name, description, properties]) => ({ name, description, inputSchema: { type: 'object', properties } })) } }
    }
    if (method === 'tools/call') {
      const t = TOOLS.find((x) => x[0] === params?.name)
      if (!t) return { jsonrpc: '2.0', id, error: { code: -32602, message: `unknown tool ${params?.name}` } }
      const r = await runCli(t[3](params.arguments || {}), process.cwd())
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: r.out || `(exit ${r.code})` }], isError: r.code !== 0 && !/^(diff|gate|app_replay)$/.test(t[0]) } }
    }
    if (method === 'prompts/list') {
      return { jsonrpc: '2.0', id, result: { prompts: [{ name: 'port_whole_app', description: 'Migrate the whole app to Rails + Hotwire + daisyUI' }, { name: 'port_unit', description: 'Port one function and pass its gate', arguments: [{ name: 'unit', required: true }] }] } }
    }
    if (method === 'prompts/get') {
      const text = params?.name === 'port_unit'
        ? `Port ${params.arguments?.unit} with rails-anything: bridge, record, write the Ruby, diff until N/N, gate. Follow the rails-anything skill.`
        : 'Migrate this app to Ruby on Rails with Hotwire, Tailwind and daisyUI using rails-anything. Follow the rails-anything skill: start with the go tool, grill me on the decisions, then port route by route until gate --app passes.'
      return { jsonrpc: '2.0', id, result: { messages: [{ role: 'user', content: { type: 'text', text } }] } }
    }
    return { jsonrpc: '2.0', id, error: { code: -32601, message: `method not found: ${method}` } }
  }
  return new Promise(() => {}) // run until stdin closes
}

module.exports = { cmdMcp, TOOLS }

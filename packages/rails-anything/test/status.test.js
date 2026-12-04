'use strict'
// status (read-only resume briefing), the status MCP tool, and setup's JSON-config agents.
const test = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { ra, copyFixture, write } = require('./helpers')

const BIN = path.join(__dirname, '..', 'bin', 'rails-anything.js')

const listing = (dir) => {
  const out = []
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) walk(p)
      else out.push(`${path.relative(dir, p)} ${fs.statSync(p).mtimeMs}`)
    }
  }
  walk(dir)
  return out.sort()
}

const status = (dir) => {
  const r = ra(dir, 'status', '--json')
  assert.strictEqual(r.code, 0, r.out)
  return JSON.parse(r.out)
}

test('status follows the stages and writes nothing', () => {
  const dir = copyFixture('calc_py')
  const before = listing(dir)
  assert.strictEqual(status(dir).stage, 'not started')
  assert.deepStrictEqual(listing(dir), before, 'status must not write files')

  assert.strictEqual(ra(dir, 'analyze', '.').code, 0)
  assert.strictEqual(status(dir).stage, 'grill the user')

  write('# Decisions\n\n## ADR-001: Keep the API\n\nStatus: accepted\n', dir, 'rails', 'port', 'DECISIONS.md')
  assert.strictEqual(ra(dir, 'bridge', '.', 'slugify').code, 0)
  const s = status(dir)
  assert.strictEqual(s.stage, 'port units')
  assert.strictEqual(s.decisions, 1)
  assert.strictEqual(s.units.open.length, 1)
  assert.match(s.next, /slugify/)
  assert.ok(s.read_first.includes('rails/port/DECISIONS.md'))

  const text = ra(dir, 'status')
  assert.match(text.out, /stage: port units/)
})

test('the MCP server lists the status tool', () => {
  const r = spawnSync(process.execPath, [BIN, 'mcp'], {
    input: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}\n',
    encoding: 'utf8',
    timeout: 10000,
  })
  const res = JSON.parse(r.stdout.split('\n')[0])
  assert.ok(res.result.tools.some((t) => t.name === 'status'))
})

test('setup registers JSON-config agents and leaves unparseable configs alone', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'ra-home-'))
  const vscode = process.platform === 'win32'
    ? path.join(home, 'AppData', 'Roaming', 'Code', 'User')
    : process.platform === 'darwin'
      ? path.join(home, 'Library', 'Application Support', 'Code', 'User')
      : path.join(home, '.config', 'Code', 'User')
  fs.mkdirSync(path.join(home, '.codeium', 'windsurf'), { recursive: true })
  fs.mkdirSync(path.join(home, '.copilot'), { recursive: true })
  fs.mkdirSync(path.join(vscode, 'globalStorage', 'saoudrizwan.claude-dev'), { recursive: true })
  const vsMcp = path.join(vscode, 'mcp.json')
  const jsonc = '{\n  // my servers\n  "servers": {}\n}\n'
  fs.writeFileSync(vsMcp, jsonc)

  // A PATH without the claude and codex CLIs, so the test never touches the real user's agents.
  const env = { ...process.env, HOME: home, USERPROFILE: home, APPDATA: path.join(home, 'AppData', 'Roaming'), PATH: path.dirname(process.execPath), NO_COLOR: '1' }
  const run = (...args) => spawnSync(process.execPath, [BIN, 'setup', ...args], { env, encoding: 'utf8' })
  const r = run()
  assert.strictEqual(r.status, 0, r.stdout + r.stderr)

  const json = (...p) => JSON.parse(fs.readFileSync(path.join(...p), 'utf8'))
  assert.deepStrictEqual(json(home, '.codeium', 'windsurf', 'mcp_config.json').mcpServers['rails-anything'].args, ['mcp'])
  assert.strictEqual(json(home, '.copilot', 'mcp-config.json').mcpServers['rails-anything'].type, 'local')
  assert.ok(fs.existsSync(path.join(home, '.copilot', 'skills', 'rails-anything', 'SKILL.md')))
  assert.ok(json(vscode, 'globalStorage', 'saoudrizwan.claude-dev', 'settings', 'cline_mcp_settings.json').mcpServers['rails-anything'])
  assert.strictEqual(fs.readFileSync(vsMcp, 'utf8'), jsonc, 'a config with comments is never overwritten')
  assert.match(r.stdout, /could not parse/)
  assert.ok(!fs.existsSync(path.join(home, '.cursor')), 'agents that are not installed are skipped')

  assert.strictEqual(run('--remove').status, 0)
  assert.strictEqual(json(home, '.codeium', 'windsurf', 'mcp_config.json').mcpServers['rails-anything'], undefined)
  assert.ok(!fs.existsSync(path.join(home, '.copilot', 'skills', 'rails-anything')))
})

'use strict'
// setup: copy the skill into each agent's skills folder and register the MCP server.
// setup --remove undoes both. doctor: check every runtime and print the fix.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { PKG, IS_WIN, parseArgs, readJSON, writeJSON, runSync, which, python, green, red, yellow, bold, dim } = require('./util')

const HOME = os.homedir()
const SKILL_SRC = path.join(PKG, 'skills', 'rails-anything')
const SKILL_DIRS = [
  ['Claude Code', path.join(HOME, '.claude', 'skills', 'rails-anything'), path.join(HOME, '.claude')],
  ['Codex', path.join(HOME, '.codex', 'skills', 'rails-anything'), path.join(HOME, '.codex')],
  ['OpenCode', path.join(HOME, '.config', 'opencode', 'skills', 'rails-anything'), path.join(HOME, '.config', 'opencode')],
  ['GitHub Copilot', path.join(HOME, '.copilot', 'skills', 'rails-anything'), path.join(HOME, '.copilot')],
]
const MCP_ENTRY = { command: 'rails-anything', args: ['mcp'] }

// VS Code keeps its user settings (and extensions' global storage) in a per-OS folder.
const VSCODE_USER = process.platform === 'win32'
  ? path.join(process.env.APPDATA || path.join(HOME, 'AppData', 'Roaming'), 'Code', 'User')
  : process.platform === 'darwin'
    ? path.join(HOME, 'Library', 'Application Support', 'Code', 'User')
    : path.join(HOME, '.config', 'Code', 'User')

// Agents configured through a JSON file: [agent, config file, folder that shows the agent is
// installed, key holding the servers, entry]. A file is only written when that folder exists.
const MCP_JSON = [
  ['Cursor', path.join(HOME, '.cursor', 'mcp.json'), path.join(HOME, '.cursor'), 'mcpServers', MCP_ENTRY],
  ['Gemini CLI', path.join(HOME, '.gemini', 'settings.json'), path.join(HOME, '.gemini'), 'mcpServers', MCP_ENTRY],
  ['Windsurf', path.join(HOME, '.codeium', 'windsurf', 'mcp_config.json'), path.join(HOME, '.codeium', 'windsurf'), 'mcpServers', MCP_ENTRY],
  ['GitHub Copilot CLI', path.join(HOME, '.copilot', 'mcp-config.json'), path.join(HOME, '.copilot'), 'mcpServers', { type: 'local', ...MCP_ENTRY, tools: ['*'] }],
  ['GitHub Copilot in VS Code', path.join(VSCODE_USER, 'mcp.json'), VSCODE_USER, 'servers', { type: 'stdio', ...MCP_ENTRY }],
  ['Cline', path.join(VSCODE_USER, 'globalStorage', 'saoudrizwan.claude-dev', 'settings', 'cline_mcp_settings.json'), path.join(VSCODE_USER, 'globalStorage', 'saoudrizwan.claude-dev'), 'mcpServers', { ...MCP_ENTRY, disabled: false }],
]

function setupSkills(remove) {
  for (const [agent, dir, home] of SKILL_DIRS) {
    if (!fs.existsSync(home)) continue
    fs.rmSync(dir, { recursive: true, force: true })
    if (!remove) fs.cpSync(SKILL_SRC, dir, { recursive: true })
    console.log(`${remove ? 'removed' : 'installed'} skill for ${agent}: ${dir}`)
  }
}

function setupMcp(remove) {
  // Claude Code and Codex through their own CLIs; the others through their JSON configs (MCP_JSON).
  if (which('claude')) {
    runSync('claude', ['mcp', 'remove', '--scope', 'user', 'rails-anything'])
    if (!remove) {
      const r = runSync('claude', ['mcp', 'add', '--scope', 'user', 'rails-anything', '--', 'rails-anything', 'mcp'])
      console.log(r.code === 0 ? 'registered MCP server with Claude Code' : yellow(`Claude Code: ${r.stderr.trim() || r.stdout.trim()}`))
    } else console.log('removed MCP server from Claude Code')
  } else if (!remove) console.log(dim('Claude Code CLI not found: add the server with  claude mcp add --scope user rails-anything -- rails-anything mcp'))
  if (which('codex')) {
    runSync('codex', ['mcp', 'remove', 'rails-anything'])
    if (!remove) {
      const r = runSync('codex', ['mcp', 'add', 'rails-anything', '--', 'rails-anything', 'mcp'])
      console.log(r.code === 0 ? 'registered MCP server with Codex' : yellow(`Codex: ${r.stderr.trim()}`))
    }
  }
  for (const [agent, file, home, key, entry] of MCP_JSON) {
    if (!fs.existsSync(home)) continue
    // Never overwrite a config we cannot parse (VS Code allows comments in mcp.json).
    const cfg = fs.existsSync(file) ? readJSON(file, null) : {}
    if (!cfg || typeof cfg !== 'object') {
      console.log(yellow(`${agent}: could not parse ${file}; add "rails-anything": ${JSON.stringify(entry)} under "${key}" yourself`))
      continue
    }
    if (remove && !cfg[key]?.['rails-anything']) continue
    cfg[key] = cfg[key] || {}
    if (remove) delete cfg[key]['rails-anything']
    else cfg[key]['rails-anything'] = entry
    writeJSON(file, cfg)
    console.log(`${remove ? 'removed MCP server from' : 'registered MCP server with'} ${agent}: ${file}`)
  }
}

function cmdSetup(argv) {
  const a = parseArgs(argv, ['remove'])
  setupSkills(a.remove)
  setupMcp(a.remove)
  if (!a.remove) {
    console.log(`\n${bold('Ready.')} Restart your agent, then ask it:`)
    console.log('  "Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes."')
    console.log(dim('Run rails-anything doctor to check the runtimes the original app needs.'))
  }
  return 0
}

const CHECKS = [
  ['node', ['node', '--version'], 'always (runs rails-anything)', null],
  ['ruby', ['ruby', '--version'], 'always (the target)', 'https://www.ruby-lang.org/en/documentation/installation/ (Ruby 3.2+)'],
  ['bundler', ['bundle', '--version'], 'always', 'gem install bundler'],
  ['rails', ['rails', '--version'], 'front door (rails new)', 'gem install rails'],
  ['python3', null, 'recording Python, and driving Go/Java/Kotlin/C#/PHP/Rust/Swift recorders', 'https://www.python.org/downloads/'],
  ['go', ['go', 'version'], 'recording Go', 'https://go.dev/dl/'],
  ['javac', ['javac', '-version'], 'recording Java / Spring Boot', 'a JDK 17+ (e.g. Temurin)'],
  ['kotlinc', ['kotlinc', '-version'], 'recording Kotlin', 'https://kotlinlang.org/docs/command-line.html'],
  ['dotnet', ['dotnet', '--version'], 'recording C#', 'https://dotnet.microsoft.com/download'],
  ['php', ['php', '--version'], 'recording PHP', 'https://www.php.net/downloads'],
  ['rustc', ['rustc', '--version'], 'recording Rust', 'https://rustup.rs'],
  ['swiftc', ['swiftc', '--version'], 'recording Swift', 'https://www.swift.org/install/'],
]

function cmdDoctor(argv) {
  const a = parseArgs(argv, ['json'])
  const rows = []
  for (const [name, cmd, need, fix] of CHECKS) {
    let version = null
    if (name === 'python3') {
      const py = python()
      if (py) version = runSync(py, ['--version']).stdout.trim() || runSync(py, ['--version']).stderr.trim()
    } else if (which(cmd[0])) {
      const r = runSync(cmd[0], cmd.slice(1))
      version = (r.stdout || r.stderr).trim().split('\n')[0] || 'installed'
    }
    rows.push({ name, ok: !!version, version, need, fix })
  }
  const skills = SKILL_DIRS.filter(([, dir]) => fs.existsSync(path.join(dir, 'SKILL.md'))).map(([agent]) => agent)
  if (a.json) {
    process.stdout.write(JSON.stringify({ runtimes: rows, skills }, null, 2) + '\n')
    return 0
  }
  for (const r of rows) console.log(`${r.ok ? green('ok  ') : r.need.startsWith('always') ? red('miss') : yellow('miss')} ${r.name.padEnd(8)} ${r.ok ? dim(r.version) : `${r.need}: ${r.fix}`}`)
  console.log(skills.length ? `${green('ok  ')} skill    installed for ${skills.join(', ')}` : `${yellow('miss')} skill    run rails-anything setup`)
  if (IS_WIN) console.log(dim('Windows: Rails runs natively; for production parity consider WSL.'))
  return rows.filter((r) => r.need.startsWith('always')).every((r) => r.ok) ? 0 : 1
}

module.exports = { cmdSetup, cmdDoctor }

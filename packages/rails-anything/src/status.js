'use strict'
// status: where the migration stands, for an agent starting a new session. Reads only; writes
// nothing and runs nothing (unlike `go`, which records, replays and moves to the next stage).
const fs = require('node:fs')
const path = require('node:path')
const { layout, loadState, readJSON, parseArgs, relTo, bold, dim, green, yellow } = require('./util')
const app = require('./app')

const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '')

function migrationStatus(L) {
  const st = loadState(L)
  const plan = readJSON(L.planJson, null)
  const adrs = (read(L.decisions).match(/^## ADR-\d+/gm) || []).length
  const rules = read(L.rules).split('\n').filter((l) => l.startsWith('- ')).length
  const units = Object.entries(st.units || {}).map(([id, u]) => ({
    id,
    status: u.status,
    port_file: u.port_file,
    last_diff: u.last_diff ? `${u.last_diff.matched}/${u.last_diff.total}` : null,
  }))
  const cases = app.loadCases(L)
  const lifted = cases.length > 0 && app.isLifted(L)
  const fr = cases.length ? app.fallbackRate(L, cases) : null
  const frontDoor = fs.existsSync(path.join(L.rails, 'config', 'rails_anything.yml')) || fs.existsSync(path.join(L.rails, 'lib', 'rails_anything', 'front_door.rb'))
  const taskText = read(L.task)
  const task = taskText ? { file: relTo(L.root, L.task), next: (taskText.match(/^# Next: (.+)$/m) || [])[1] || taskText.split('\n')[0] } : null
  const open = units.filter((u) => u.status !== 'done')

  let stage
  let next
  if (!plan) [stage, next] = ['not started', 'rails-anything go']
  else if (!adrs) [stage, next] = ['grill the user', 'settle the decisions in PLAN.md with the user, write them to DECISIONS.md as ## ADR-001: ..., then rails-anything go']
  else if (!cases.length && !units.length) [stage, next] = ['record the original', 'rails-anything go -- <command that starts the original>']
  else if (!cases.length) [stage, next] = ['port units', open.length ? `finish ${open[0].id}: diff until N/N, then gate` : 'bridge the next unit in plan.json']
  else if (lifted) [stage, next] = ['lifted', 'nothing left; keep rails-anything gate --app in CI']
  else if (!frontDoor) [stage, next] = ['build the front door', 'rails-anything go']
  else if (fr.fallback > 0) [stage, next] = ['port routes', 'rails-anything go (replays, then writes the next route to TASK.md)']
  else [stage, next] = ['gate and lift', 'rails-anything gate --app, then ask the user before rails-anything app lift']

  const files = [L.task, L.rules, L.decisions, L.map, L.handoff, L.glossary].filter((f) => fs.existsSync(f)).map((f) => relTo(L.root, f))
  return {
    repo: L.root,
    stage,
    next,
    task,
    decisions: adrs,
    rules,
    units: { total: plan ? (plan.units || []).length : 0, bridged: units.length, done: units.length - open.length, open },
    app: cases.length ? { cases: cases.length, fallback: fr.fallback, front_door: frontDoor, lifted, last_replay: st.app?.last_replay || null } : null,
    read_first: files,
  }
}

function cmdStatus(argv) {
  const a = parseArgs(argv, ['json'])
  const L = layout(a.repo || a._[0] || '.')
  const s = migrationStatus(L)
  if (a.json) {
    process.stdout.write(JSON.stringify(s, null, 2) + '\n')
    return 0
  }
  console.log(`${bold('stage')}: ${s.stage}`)
  console.log(`${bold('next')}:  ${s.next}`)
  if (s.task) console.log(`${bold('task')}:  ${s.task.next} ${dim(`(${s.task.file})`)}`)
  console.log(`decisions ${s.decisions} ADRs, rules ${s.rules}`)
  if (s.units.total || s.units.bridged) console.log(`units ${s.units.done} done of ${s.units.bridged} bridged (${s.units.total} in plan)`)
  for (const u of s.units.open.slice(0, 10)) console.log(`  ${yellow(u.status.padEnd(11))} ${u.id}${u.last_diff ? dim(` last diff ${u.last_diff}`) : ''}`)
  if (s.app) {
    const r = s.app.last_replay
    console.log(`app ${s.app.cases} cases, fallback ${s.app.fallback}/${s.app.cases}${r ? `, last replay ${r.matched}/${r.total} (${r.at.slice(0, 10)})` : ', never replayed'}${s.app.lifted ? green(', lifted') : ''}`)
  }
  if (s.read_first.length) console.log(`read first: ${s.read_first.join(', ')}`)
  return 0
}

module.exports = { cmdStatus, migrationStatus }

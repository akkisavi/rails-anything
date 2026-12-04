'use strict'
// `go`: one command that moves the migration to its next stage and writes rails/port/TASK.md.
// Run it, do what TASK.md says, run it again.
const fs = require('node:fs')
const path = require('node:path')
const { layout, loadState, readJSON, writeFile, parseArgs, bold, green, yellow, relTo } = require('./util')
const { cmdAnalyze } = require('./analyze')
const app = require('./app')

function decisionsSettled(L) {
  if (!fs.existsSync(L.decisions)) return false
  return /^## ADR-\d+/m.test(fs.readFileSync(L.decisions, 'utf8'))
}

function nextRoute(L) {
  const plan = readJSON(L.planJson, { routes: [] })
  const st = app.cmdAppStatus
  void st
  const cases = app.loadCases(L)
  const fr = app.fallbackRate(L, cases)
  const firstCase = cases.find((c) => fr.names.includes(c.name))
  const route = firstCase && firstCase.request
    ? (plan.routes || []).find((r) => {
        const re = new RegExp('^' + r.path.replace(/:\w+/g, '[^/]+') + '/?$')
        return (r.method === firstCase.request.method || r.method === 'ANY') && re.test(firstCase.request.path.split('?')[0])
      })
    : null
  return { fr, firstCase, route }
}

function task(L, stage, body) {
  writeFile(L.task, `# Next: ${stage}\n\n${body.trim()}\n\nWhen it is done, run \`rails-anything go\` again.\n`)
  console.log(`${bold('stage')}: ${stage}`)
  console.log(`task: ${relTo(process.cwd(), L.task)}`)
}

async function cmdGo(argv) {
  const a = parseArgs(argv, ['cli'])
  const L = layout(a.repo || a._[0] || '.')
  const repo = relTo(process.cwd(), L.root) || '.'
  const command = a.rest
  const st = loadState(L)

  // 1. plan
  if (!fs.existsSync(L.planJson)) {
    await cmdAnalyze([L.root])
    task(L, 'grill the user', `
The plan is in \`rails/port/PLAN.md\`. Do not port anything yet.

1. Read PLAN.md and plan.json. Facts are yours to find (read the code, run the app); decisions are the user's.
2. Ask the decisions listed under "Decisions to settle with the user" in rounds, each with your
   recommended answer, until every one is settled.
3. Write each decision to \`rails/port/DECISIONS.md\` as \`## ADR-001: <title>\` (Status, Context, Decision, Consequences).
4. Start \`rails/port/GLOSSARY.md\` (domain terms and their Ruby names) and \`rails/port/MAP.md\` (the waves, each unit open).`)
    return 0
  }
  if (!decisionsSettled(L)) {
    task(L, 'grill the user', 'DECISIONS.md has no ADR yet. Settle the decisions in PLAN.md with the user and write them as ADRs (## ADR-001: ...).')
    return 0
  }

  // 2. record the whole app
  if (!app.loadCases(L).length) {
    if (!command.length) {
      task(L, 'record the original', `
Record what the original does from the outside, so every later step is held to it.

    rails-anything go -- <command that starts the original; it must read PORT or use {port}>

Collect real requests first (tests, docs, curl examples, forms, error paths: bad input, missing
records, unauthenticated) as JSON lines \`{"method","path","headers","body"}\` in
\`rails/port/app-cases/inputs.jsonl\`. GET routes without parameters are discovered for you.
Recording runs the real code: use a copy of the database (\`--db-reset "<command>"\`).`)
      return 0
    }
    const cliInputs = path.join(L.appCases, 'cli.jsonl')
    if (a.cli || fs.existsSync(cliInputs)) {
      if (!fs.existsSync(cliInputs)) {
        task(L, 'collect CLI invocations', `Write one JSON line per invocation to \`rails/port/app-cases/cli.jsonl\`: {"name", "args": [...], "stdin", "env"}. Cover every command and flag, --help, bad input and each error exit code. Then run \`rails-anything go --cli -- ${command.join(' ') || '<command>'}\` again.`)
        return 0
      }
      const code = await app.cmdAppRecord([L.root, '--cli', '--inputs', cliInputs, '--', ...command])
      if (code !== 0) return code
      if ((await app.cmdAppReplay([L.root, '--original'])) !== 0) {
        task(L, 'stabilise the recording', 'The original does not replay its own recording 100%: add [..] wildcards for noise in rails/port/app-cases/cli/*.json, then `rails-anything app replay --original`.')
        return 1
      }
    } else {
    const inputs = path.join(L.appCases, 'inputs.jsonl')
    const args = [L.root, '--http', ...(fs.existsSync(inputs) ? ['--inputs', inputs] : []), ...(a.dbReset ? ['--db-reset', a.dbReset] : []), '--', ...command]
    const code = await app.cmdAppRecord(args)
    if (code !== 0) return code
    const orig = await app.cmdAppReplay([L.root, '--original'])
    if (orig !== 0) {
      task(L, 'stabilise the recording', 'The original does not replay its own recording 100%. Add [..] wildcards for noise (timestamps, ids) in the case files, or pin it with inputs, then `rails-anything app replay --original` until it passes.')
      return 1
    }
    }
  }

  // 3. front door
  if (!fs.existsSync(path.join(L.rails, 'Gemfile')) || (!app.isLifted(L) && !fs.existsSync(path.join(L.rails, 'config', 'rails_anything.yml')))) {
    const code = await app.cmdAppFrontDoor([L.root])
    if (code !== 0) return code
  }

  // 4. replay through Rails and pick the next route
  if (app.isLifted(L)) {
    console.log(green('lifted: the app runs on Rails alone. Run rails-anything app gate --app in CI.'))
    return 0
  }
  const rc = await app.cmdAppReplay([L.root])
  const { fr, firstCase, route } = nextRoute(L)
  if (rc !== 0) {
    task(L, 'fix the replay', `
\`rails-anything app replay ${repo}\` is red. Fix one case at a time:

    rails-anything app replay ${repo} --case <name from the report>

Read its difference, form one hypothesis, change the Rails code, rerun that case until green, then
the full replay. Never edit a recorded case without the user's yes (record why in DECISIONS.md).`)
    return 1
  }
  if (fr.fallback === 0) {
    const g = await app.cmdAppGate([L.root])
    if (g !== 0) {
      task(L, 'pass the app gate', `Every route is wired. Make \`rails-anything gate ${repo} --app\` pass, then \`rails-anything app lift ${repo}\`.`)
      return 1
    }
    task(L, 'lift', `Fallback rate 0 and the gate passes. Ask the user, then run \`rails-anything app lift ${repo}\`.`)
    return 0
  }
  if (app.settings(L).kind === 'cli') {
    const c = app.loadCases(L).find((x) => fr.names.includes(x.name))
    const cmd = c.input.args[0] || '(no arguments)'
    task(L, `port the ${cmd} command`, `
Fallback rate: ${fr.fallback}/${fr.total}. Next invocation still answered by the original: **${[app.settings(L).cli_name, ...c.input.args].join(' ')}**.

1. Claim it in \`rails/port/MAP.md\`; run \`rails-anything rules ${repo}\`.
2. Port the functions it calls (bridge, record, diff, gate per unit).
3. \`rails-anything app wire ${repo} <unit> --command ${c.input.args[0] || '*'}\` creates \`rails/app/cli/<unit>.rb\`: write \`Cli::<Unit>.call(argv)\` (read $stdin, print to $stdout/$stderr, return the exit code; same files written).
4. \`rails-anything app replay ${repo}\`: 100% again, lower fallback rate.`)
    return 0
  }
  const plan = readJSON(L.planJson, { units: [] })
  const unitsInFile = route ? plan.units.filter((u) => u.file === route.file) : []
  task(L, `port ${route ? route.id : `${firstCase.request.method} ${firstCase.request.path}`}`, `
Fallback rate: ${fr.fallback}/${fr.total}. Next route still answered by the original:
**${firstCase.request.method} ${firstCase.request.path}**${route ? ` (defined at \`${route.file}:${route.line}\`)` : ''}.

1. Claim it in \`rails/port/MAP.md\`. Run \`rails-anything rules ${repo}\` and follow every rule.
2. Port the logic it needs first, unit by unit (wave 1-2 before 3):
${unitsInFile.filter((u) => u.recordable).slice(0, 8).map((u) => `   - \`${u.id}\`: \`rails-anything bridge ${repo} "${u.id}"\`, \`record\`, port, \`diff\`, \`gate\``).join('\n') || '   - (no recordable functions in that file: port the handler directly)'}
3. Write the Rails side: model (ActiveRecord on the same table), route in \`config/routes.rb\`,
   controller action, and for HTML an ERB view with Turbo + Stimulus + Tailwind + daisyUI
   (read the skill's frontend.md). Same URL, status codes, redirects and JSON shape.
4. \`rails-anything app wire ${repo} <unit-name> --route "${route ? `${route.method === 'ANY' ? 'GET' : route.method} ${route.path}` : `${firstCase.request.method} ${firstCase.request.path}`}"\`
5. \`rails-anything app replay ${repo}\`: 100% again, lower fallback rate. Add a Minitest test for the action.
6. Mark it done in MAP.md; at a checkpoint from DECISIONS.md, report to the user and wait.`)
  void st
  void yellow
  return 0
}

module.exports = { cmdGo }

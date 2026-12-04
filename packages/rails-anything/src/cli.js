'use strict'
const HELP = `rails-anything: migrate any app to Ruby on Rails (Hotwire, Tailwind, daisyUI), one piece at a
time, checked against the original's recorded behavior at every step.

Start
  setup [--remove]                 install the agent skill and register the MCP server
  doctor                           check Ruby, Rails and the runtimes the original needs
  go [-- <start command>]          move the migration to its next stage; writes rails/port/TASK.md
  status [<repo>] [--json]         where the migration stopped (read-only; start of a new session)

Plan
  analyze <repo> [--json] [-o f]   languages, routes, templates, functions in waves, decisions

One unit (a function)
  bridge <repo> <unit>             Ruby skeleton in rails/app/services + TASK.md
  record <repo> <unit> [--inputs f] [--count N] [--pin-clock] [--from-tests -- <test cmd>]
                                   the original's behavior -> rails/port/cases
  diff <repo> <unit> [--json]      replay the cases against the Ruby port (must be N/N)
  gate <repo> <unit>|--all|--app   done means gate passes
  rules <repo> [--add "<rule>"]    behavior the user corrected; every unit keeps it
  drift <repo>                     has the original changed since recording? (units + app)

Whole app
  app record <repo> --http [--inputs f] [--db-reset cmd] [--db-dump cmd]
             [--effect-env NAME=http|smtp|smtp_host|smtp_port,...] -- <start command>
  app front-door <repo>            Rails 8 app that proxies routes not ported yet to the original
  app wire <repo> <unit> --route "GET /path/:id"
  app replay <repo> [--original] [--case name] [--mode text|status|exact]
  app status <repo> [--write]      fallback rate, wired routes, units; writes PORT_MAP.md
  app lift <repo>                  remove the front door once nothing falls back

Agents
  mcp                              MCP server on stdio (the same steps as tools)

Recording runs the original code: work on a copy, with a test database.`

async function main(argv) {
  const [cmd, ...rest] = argv
  switch (cmd) {
    case undefined:
    case 'help':
    case '--help':
    case '-h':
      console.log(HELP)
      return 0
    case '--version':
    case '-v':
      console.log(require('../package.json').version)
      return 0
    case 'setup':
      return require('./setup').cmdSetup(rest)
    case 'doctor':
      return require('./setup').cmdDoctor(rest)
    case 'analyze':
      return require('./analyze').cmdAnalyze(rest)
    case 'status':
      return require('./status').cmdStatus(rest)
    case 'go':
      return require('./go').cmdGo(rest)
    case 'bridge':
      return require('./units').cmdBridge(rest)
    case 'record':
      return require('./units').cmdRecord(rest)
    case 'diff':
      return require('./units').cmdDiff(rest)
    case 'gate':
      return require('./units').cmdGate(rest)
    case 'rules':
      return require('./units').cmdRules(rest)
    case 'app':
      return require('./app').cmdApp(rest)
    case 'drift':
      return require('./drift').cmdDrift(rest)
    case 'map':
      return require('./app').cmdAppStatus([...rest, '--write'])
    case 'mcp':
      return require('./mcp').cmdMcp(rest)
    default:
      throw new Error(`unknown command "${cmd}". Run rails-anything help.`)
  }
}

module.exports = { main }

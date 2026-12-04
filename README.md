<p align="center">
  <a href="https://rails-anything.vercel.app">
    <img src="https://raw.githubusercontent.com/akkisavi/rails-anything/master/packages/rails-anything/docs/assets/logo.png?v=2" width="140" height="140" alt="Rails Anything logo: tracks leading to a code sign">
  </a>
</p>

<h1 align="center">Rails Anything</h1>

<p align="center">
<a href="https://www.npmjs.com/package/rails-anything"><img src="https://img.shields.io/npm/v/rails-anything?style=flat&colorA=111111&colorB=a51c1c&label=npm" alt="npm version"></a>
<a href="https://www.npmjs.com/package/rails-anything"><img src="https://img.shields.io/npm/d18m/rails-anything?style=flat&colorA=111111&colorB=a51c1c&label=npm%20downloads" alt="npm downloads"></a>
<a href="https://github.com/akkisavi/rails-anything/actions/workflows/rails-anything.yml"><img src="https://github.com/akkisavi/rails-anything/actions/workflows/rails-anything.yml/badge.svg?branch=master" alt="tests"></a>
<a href="#license"><img src="https://img.shields.io/badge/license-MIT-111111?style=flat&colorA=111111&colorB=a51c1c" alt="MIT license"></a>
<a href="https://m8ven.ai/mcp/akkisavi/rails-anything?s=readme"><img src="https://m8ven.ai/badge/mcp/akkisavi/rails-anything" alt="M8ven Score"></a>
</p>

<p align="center">
Migrate your app to Ruby on Rails, and prove it still behaves the same.
</p>

<p align="center">
<b>Website and docs:</b> <a href="https://rails-anything.vercel.app">rails-anything.vercel.app</a>
</p>

<p align="center">
Rails 8 · Hotwire (Turbo + Stimulus) · Tailwind CSS · daisyUI<br>
from TypeScript, JavaScript, Python, Go, Java/Spring Boot, Kotlin, C#, PHP, Rust and Swift
</p>

<p align="center">
Inspired by <a href="https://github.com/erkamyaman/rust-anything">rust-anything</a> by <a href="https://github.com/erkamyaman">erkamyaman</a> 🦀 ➜ 💎
</p>

## Quick start

Paste this into your coding agent:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Or install it yourself:

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> [!WARNING]
> Recording runs the original's real code. Work on a copy, with a test database (`--db-reset "<command>"`).

## How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="packages/rails-anything/docs/assets/how-it-works-dark.svg">
    <img src="packages/rails-anything/docs/assets/how-it-works-light.svg" width="880" alt="analyze plans the migration; the user settles the decisions; app record captures the original's HTTP behavior; the front door puts Rails in front of the original and proxies what is not ported yet; each route is bridged, recorded, ported by your agent, diffed and gated until nothing falls back; lift leaves a pure Rails app">
  </picture>
</p>

**What counts as done.** Behavior, not your tests. `record` runs the original on generated and given inputs and saves what each call returns, raises and prints; `app record` saves what each HTTP request answers (status, redirects, JSON, page text), running every request twice so changing values become wildcards. A piece is done when `gate` passes: every recorded case matches, and the checks for edited recordings, stubs, recorded answers pasted into the port, unrecorded error paths, fewer tests than before, rubocop and brakeman all pass. Your own `bin/rails test` runs too.

**Your tests become cases.** `record --from-tests -- pytest` (or `npx jest`, `node --test`) runs the original's own suite with the function instrumented, and every call it makes becomes a recorded case. The source is restored byte for byte afterwards. `--pin-clock` freezes time at 2026-01-01 for the original and the Ruby port alike, so date-dependent code can match.

**Side effects count.** A port that forgets to charge the card or send the receipt must fail. `app record --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port --db-dump "<cmd>"` points the app at local stand-ins that record every outgoing HTTP call and email, and dumps the database after every write; replay checks the Rails app makes the same calls, sends the same mail and leaves the same rows.

**Web apps and CLI tools.** `app record --http` records a server; `app record --cli --inputs cli.jsonl` records a command-line tool (exit code, stdout, stderr, files written, stdin), each run in a throwaway copy of the repo. A CLI's front door is `rails/bin/<name>`: ported commands run in Rails, the rest exec the original.

**The app keeps running.** `app front-door` runs `rails new` with Tailwind and importmap, adds daisyUI, and puts a small Rack middleware in front that proxies every route Rails does not own yet to the original. Routes move over one at a time with `app wire`, each with a kill switch (`RAILS_ANYTHING_UNIT_<NAME>=original`). `app replay` must stay at 100% while the fallback rate drops to zero; then `app lift` removes the proxy.

**The original keeps changing?** `rails-anything drift` re-runs the original on every recorded case and lists what now answers differently, plus routes no case records. CI runs the tests on Linux, Windows and macOS, and the bundled GitHub Action runs `gate` on every pull request.

**A new frontend, the same pages.** Pages are rebuilt as ERB views with Turbo Frames and Streams, Stimulus controllers and daisyUI components. Replay compares them by visible text, so the markup is new but every heading, label, price and empty state must still be there. JSON responses must match exactly.

**Report or migrate, you pick.** `analyze` only reports: languages, frameworks, routes, templates and functions in waves (models, logic, routes, views, jobs), every dependency with its Rails equivalent, and the decisions to settle with you. It is a plain command, so the report costs no tokens. `go` migrates: each run moves to the next stage and writes the next task to `rails/port/TASK.md` for your agent.

**Your agent writes the Ruby; you make the calls.** The agent skill grills you on the decisions (database, auth, equivalence bar, cut-over) and writes them down as ADRs, stops at the checkpoints you choose, and stops to ask when three attempts gain no matching case. Corrections you make become rules every later piece keeps (`rails-anything rules --add`).

**Agents.** `rails-anything setup` adds the skill and the MCP server to Claude Code, Codex, OpenCode and GitHub Copilot, and the MCP server to Cursor, Gemini CLI, Windsurf, GitHub Copilot in VS Code and Cline. Any other MCP client can run `rails-anything mcp`. As a Claude Code plugin: `claude plugin marketplace add akkisavi/rails-anything`, then `claude plugin install rails-anything@rails-anything`.

Everything it writes lives in `<repo>/rails/`: the Rails app, and `rails/port/` with the plan, decisions, glossary, rules, recorded cases and the port map.

## Commands

| Command | What it does |
|---|---|
| `rails-anything go [-- <start command>]` | Move the migration to its next stage and write `rails/port/TASK.md` |
| `rails-anything status [<repo>]` | Where the migration stopped: stage, next step, open units (read-only; run it first in a new session) |
| `rails-anything analyze <repo>` | Plan: routes, templates, functions in waves, dependencies, decisions |
| `rails-anything bridge <repo> <unit>` | Ruby skeleton for one function in `app/services` |
| `rails-anything record <repo> <unit>` | Record the original function on edge cases, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Replay the cases against the Ruby port (must be N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Done means gate passes |
| `rails-anything rules <repo> [--add "<rule>"]` | Behavior you corrected, kept by every later piece |
| `rails-anything drift <repo>` | Has the original changed since it was recorded? |
| `rails-anything app record <repo> --http -- <start command>` | Record the whole original over HTTP (`--effect-env`, `--db-dump` for side effects) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Record a CLI tool |
| `rails-anything app front-door <repo>` | Rails app that proxies routes not ported yet |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Hand a route to Rails (`--command <name>` for a CLI) |
| `rails-anything app replay <repo>` | Replay every HTTP case through Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback rate, wired routes, units done |
| `rails-anything app lift <repo>` | Remove the proxy once nothing falls back |
| `rails-anything setup \| doctor \| mcp` | Install for agents, check runtimes, MCP server |

## Tested

Every push runs the end-to-end suite on **Ubuntu, Windows and macOS** in
[GitHub Actions](https://github.com/akkisavi/rails-anything/actions/workflows/rails-anything.yml).
It drives real Python and Node originals through the recorders, real Ruby ports through the
replay harness, and real HTTP, SMTP and SQLite for side effects. It checks both that a correct
port passes and that a wrong one is caught: half-up vs banker's rounding, `1` vs `1.0`, a
forgotten email, a wrong exit code, an edited recording, a recorded answer pasted into the port.

**25 of 25 pass.** Every test, with its result and time: [test results](packages/rails-anything/docs/test-results.md)
(regenerate with `npm run test:report`).

## In CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

## Inspiration and credits

Rails Anything is inspired by **[rust-anything](https://github.com/erkamyaman/rust-anything)** by
**[erkamyaman](https://github.com/erkamyaman)**, which migrates apps to Rust the same way. The
core ideas come from it: the original's recorded behavior is the spec, a `gate` that refuses
shortcuts, one piece at a time behind a front door, a `go` command and an agent skill that guides
the work. Rails Anything applies them to Ruby on Rails with Hotwire, Tailwind and daisyUI.
If you're moving code to Rust, use rust-anything, and give it a ⭐.

The recorders are PortPilot's language adapters.

## License

Licensed under [MIT](packages/rails-anything/LICENSE). Ports and generated code in your repository are yours.


## Repository layout

| Path | What it is |
|---|---|
| [packages/rails-anything](packages/rails-anything) | The `rails-anything` CLI, MCP server and agent skill |
| [adapters](adapters) | Language recorders shared by rails-anything and PortPilot |
| [site](site) | The website and docs at [rails-anything.vercel.app](https://rails-anything.vercel.app) |

# ruby-anything

Migrate your app to **Ruby on Rails** (Rails 8, Hotwire with Turbo and Stimulus, Tailwind CSS,
daisyUI) one piece at a time, checked against the original at every step. The original's
recorded behavior is the spec: a piece counts as done only when every recorded case matches and
`gate` passes.

Source languages: TypeScript, JavaScript, Python, Go, Java (Spring Boot), Kotlin, C#, PHP, Rust,
Swift. Routes are found for Express, Fastify, Koa, NestJS, Flask, FastAPI, Django, Spring,
ASP.NET Core, Laravel, Gin/Echo/Fiber/net/http, Axum/Actix and Sinatra. Anything else is still
recorded and replayed over HTTP.

## Quick start

Paste this into your coding agent (Claude Code, Codex, Cursor, Gemini CLI, OpenCode):

> Install Ruby Anything with `npm i -g ruby-anything`, then run `ruby-anything setup`. Run
> `ruby-anything go -- <command that starts this app>` and finish the port until
> `ruby-anything gate --app` passes.

`setup` copies the agent skill to `~/.claude/skills`, `~/.codex/skills` and
`~/.config/opencode/skills`, and registers the MCP server (`ruby-anything mcp`) with Claude Code,
Codex, Cursor and Gemini CLI. `setup --remove` undoes it. `ruby-anything doctor` checks Ruby,
Rails and the runtimes your original needs.

Claude Code plugin instead: `claude plugin marketplace add <this repo>` then
`claude plugin install ruby-anything@ruby-anything`.

## How it works

```
analyze ─► grill the user (ADRs) ─► app record ─► front door ─► route by route ─► lift
                                    (HTTP cases)  (Rails proxies   bridge/record/diff/gate
                                                   the rest)        per function, wire per route
```

1. **Plan**: `ruby-anything analyze <repo>` finds languages, frameworks, routes, templates and
   functions, puts them in waves (models, logic, routes, views, jobs), maps dependencies to gems,
   and lists the decisions for the user.
2. **Record**: `ruby-anything app record <repo> --http -- <start command>` runs the original twice
   on every request and saves status, redirects, JSON and page text (noise becomes `[..]`).
3. **Front door**: `ruby-anything app front-door <repo>` runs `rails new` with Tailwind and
   importmap, adds daisyUI, and installs a Rack middleware that proxies every route Rails does
   not own yet to the original. The app works from day one.
4. **Port**: per function, `bridge` → `record` → write Ruby → `diff` (N/N) → `gate`. Per route,
   write the controller, model and ERB + Turbo + Stimulus + daisyUI view, then `app wire` it.
   `app replay` must stay at 100% while the fallback rate drops.
5. **Lift**: `ruby-anything app lift <repo>` refuses until nothing falls back and every gate
   passes, replays Rails alone, then removes the proxy.

`gate` blocks the usual shortcuts: an edited recording, recorded answers written into the code,
stubs, unrecorded error paths, fewer tests than before, and lint or security warnings.

Everything it writes lives in `<repo>/rails/`: the Rails app, and `rails/port/` (plan, ADRs,
glossary, rules, cases, map, handoff).

## Commands

```
ruby-anything setup | doctor | go [-- <start command>]
ruby-anything analyze <repo> [--json]
ruby-anything bridge|record|diff|gate <repo> <unit>      gate --all | --app
ruby-anything rules <repo> [--add "<rule>"]
ruby-anything app record|front-door|wire|replay|status|lift <repo> ...
ruby-anything mcp
```

**Recording runs the original's real code.** Work on a copy, with a test database
(`--db-reset "<command>"`).

## Development

The recorders are PortPilot's language adapters (`../../adapters`), copied into the package
by `npm pack` (`scripts/sync-adapters.js`). `npm test` runs the end-to-end tests.

---
title: "CLI"
description: "Every ruby-anything command."
---

# CLI

| Command | What it does |
|---|---|
| `ruby-anything go [-- <start command>]` | Move the migration to its next stage and write `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Where the migration stopped: stage, next step, open units (read-only; run it first in a new session) |
| `ruby-anything analyze <repo>` | Plan: routes, templates, functions in waves, dependencies, decisions |
| `ruby-anything bridge <repo> <unit>` | Ruby skeleton for one function in `app/services` |
| `ruby-anything record <repo> <unit>` | Record the original function on edge cases, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Replay the cases against the Ruby port (must be N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Done means gate passes |
| `ruby-anything rules <repo> [--add "<rule>"]` | Behavior you corrected, kept by every later piece |
| `ruby-anything drift <repo>` | Has the original changed since it was recorded? |
| `ruby-anything app record <repo> --http -- <start command>` | Record the whole original over HTTP (`--effect-env`, `--db-dump` for side effects) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Record a CLI tool |
| `ruby-anything app front-door <repo>` | Rails app that proxies routes not ported yet |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Hand a route to Rails (`--command <name>` for a CLI) |
| `ruby-anything app replay <repo>` | Replay every HTTP case through Rails (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback rate, wired routes, units done |
| `ruby-anything app lift <repo>` | Remove the proxy once nothing falls back |
| `ruby-anything setup \| doctor \| mcp` | Install for agents, check runtimes, MCP server |

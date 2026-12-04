---
title: "Quick start"
description: "Install Rails Anything, register it with your coding agent, and start a migration."
---

# Quick start

## Let your agent do it

Paste this into Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot or Cline:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

The agent loads the Rails Anything skill, asks you the decisions the port depends on, and stops
at the checkpoints you choose.

## Or do it yourself

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Warning.** Recording runs the original's real code. Work on a copy, with a test database
> (`--db-reset "<command>"`). Never point it at production data.

## The one command: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Each run moves the migration to its next stage and writes `rails/port/TASK.md`. Do what it says
(or let your agent), then run `go` again. See [The loop](/docs/concepts/the-loop).

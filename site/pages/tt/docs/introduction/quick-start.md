---
title: "Тиз башлау"
description: "Rails Anything урнаштырыгыз, код язу агентында теркәгез һәм күчерүне башлагыз."
---

# Тиз башлау

## Агентка тапшырыгыз

Моны Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot яки Cline эченә куегыз:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Агент Rails Anything skill-ын йөкли, күчерү бәйле булган карарлар турында сорый һәм сез сайлаган тикшерү нокталарында туктый.

## Яки үзегез эшләгез

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Кисәтү.** Яздыру оригиналның чын кодын эшләтә. Күчермәне һәм тест мәгълүмат базасын
> (`--db-reset "<command>"`) кулланыгыз. Аны production мәгълүматларына беркайчан юнәлтмәгез.

## Бер команда: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Һәр эшләтү күчерүне киләсе этапка күчерә һәм `rails/port/TASK.md` яза. Андагы күрсәтмәләрне үтәгез (яки агентка тапшырыгыз), аннары `go` командасын кабат эшләтегез. [Циклны](/tt/docs/concepts/the-loop) карагыз.

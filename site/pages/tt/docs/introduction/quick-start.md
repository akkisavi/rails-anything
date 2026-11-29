---
title: "Тиз башлау"
description: "Ruby Anything урнаштырыгыз, код язу агентында теркәгез һәм күчерүне башлагыз."
---

# Тиз башлау

## Агентка тапшырыгыз

Моны Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot яки Cline эченә куегыз:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Агент Ruby Anything skill-ын йөкли, күчерү бәйле булган карарлар турында сорый һәм сез сайлаган тикшерү нокталарында туктый.

## Яки үзегез эшләгез

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Кисәтү.** Яздыру оригиналның чын кодын эшләтә. Күчермәне һәм тест мәгълүмат базасын
> (`--db-reset "<command>"`) кулланыгыз. Аны production мәгълүматларына беркайчан юнәлтмәгез.

## Бер команда: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Һәр эшләтү күчерүне киләсе этапка күчерә һәм `rails/port/TASK.md` яза. Андагы күрсәтмәләрне үтәгез (яки агентка тапшырыгыз), аннары `go` командасын кабат эшләтегез. [Циклны](/tt/docs/concepts/the-loop) карагыз.

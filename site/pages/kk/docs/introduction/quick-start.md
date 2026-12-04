---
title: "Жылдам бастау"
description: "Rails Anything орнатып, код жазу агентінде тіркеңіз де, көшіруді бастаңыз."
---

# Жылдам бастау

## Агентке тапсырыңыз

Мұны Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot немесе Cline ішіне қойыңыз:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Агент Rails Anything skill-ін жүктейді, көшіру тәуелді шешімдерді сұрайды және сіз таңдаған бақылау нүктелерінде тоқтайды.

## Немесе өзіңіз орындаңыз

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Ескерту.** Жазу түпнұсқаның нақты кодын орындайды. Көшірмемен және тест дерекқорымен
> (`--db-reset "<command>"`) жұмыс істеңіз. Ешқашан production деректеріне бағыттамаңыз.

## Бір команда: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Әр іске қосу көшіруді келесі кезеңге өткізіп, `rails/port/TASK.md` жазады. Ондағы нұсқауларды орындап (немесе агентке тапсырып), `go` командасын қайта іске қосыңыз. [Циклді](/kk/docs/concepts/the-loop) қараңыз.

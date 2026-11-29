---
title: "Жылдам бастау"
description: "Ruby Anything орнатып, код жазу агентінде тіркеңіз де, көшіруді бастаңыз."
---

# Жылдам бастау

## Агентке тапсырыңыз

Мұны Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot немесе Cline ішіне қойыңыз:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Агент Ruby Anything skill-ін жүктейді, көшіру тәуелді шешімдерді сұрайды және сіз таңдаған бақылау нүктелерінде тоқтайды.

## Немесе өзіңіз орындаңыз

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Ескерту.** Жазу түпнұсқаның нақты кодын орындайды. Көшірмемен және тест дерекқорымен
> (`--db-reset "<command>"`) жұмыс істеңіз. Ешқашан production деректеріне бағыттамаңыз.

## Бір команда: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Әр іске қосу көшіруді келесі кезеңге өткізіп, `rails/port/TASK.md` жазады. Ондағы нұсқауларды орындап (немесе агентке тапсырып), `go` командасын қайта іске қосыңыз. [Циклді](/kk/docs/concepts/the-loop) қараңыз.

---
title: "Тез баштоо"
description: "Rails Anything орнотуп, программалоочу агентиңизге каттап, миграцияны баштаңыз."
---

# Тез баштоо

## Агентке тапшырыңыз

Муну Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot же Cline'го чаптаңыз:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Агент Rails Anything skill'ин жүктөп, порт көз каранды болгон чечимдер тууралуу сизден сурайт жана сиз тандаган текшерүү чекиттеринде токтойт.

## Же өзүңүз аткарыңыз

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Эскертүү.** Жазуу түп нусканын чыныгы кодун иштетет. Көчүрмөдө, тест маалымат базасы менен иштеңиз
> (`--db-reset "<command>"`). Аны production маалыматтарына эч качан багыттабаңыз.

## Бир буйрук: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Ар бир иштетүү миграцияны кийинки баскычка жылдырып, `rails/port/TASK.md` жазат. Анда айтылганды өзүңүз (же агентиңизге тапшырып) аткарыңыз да, `go` буйругун кайра иштетиңиз. [Циклди](/ky/docs/concepts/the-loop) караңыз.

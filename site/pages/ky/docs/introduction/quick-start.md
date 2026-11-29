---
title: "Тез баштоо"
description: "Ruby Anything орнотуп, программалоочу агентиңизге каттап, миграцияны баштаңыз."
---

# Тез баштоо

## Агентке тапшырыңыз

Муну Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot же Cline'го чаптаңыз:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Агент Ruby Anything skill'ин жүктөп, порт көз каранды болгон чечимдер тууралуу сизден сурайт жана сиз тандаган текшерүү чекиттеринде токтойт.

## Же өзүңүз аткарыңыз

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Эскертүү.** Жазуу түп нусканын чыныгы кодун иштетет. Көчүрмөдө, тест маалымат базасы менен иштеңиз
> (`--db-reset "<command>"`). Аны production маалыматтарына эч качан багыттабаңыз.

## Бир буйрук: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Ар бир иштетүү миграцияны кийинки баскычка жылдырып, `rails/port/TASK.md` жазат. Анда айтылганды өзүңүз (же агентиңизге тапшырып) аткарыңыз да, `go` буйругун кайра иштетиңиз. [Циклди](/ky/docs/concepts/the-loop) караңыз.

---
title: "Çalt başlamak"
description: "Ruby Anything-i gurnaň, kod ýazýan agentiňizde bellige alyň we migrasiýany başlaň."
---

# Çalt başlamak

## Agentiňize ýerine ýetiriň

Muny Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ýa-da Cline-a giriziň:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Agent Ruby Anything skill'ini ýükleýär, portuň bagly bolan kararlary barada soraýar we saýlan gözegçilik nokatlaryňyzda saklanýar.

## Ýa-da özüňiz ýerine ýetiriň

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Duýduryş.** Ýazga almak asyl programmanyň hakyky koduny işledýär. Nusgada we test maglumatlar bazasy (`--db-reset "<command>"`) bilen işläň. Ony production maglumatlaryna hiç haçan gönükdirmäň.

## Bir buýruk: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Her işlediliş migrasiýany indiki tapgyra geçirýär we `rails/port/TASK.md` ýazýar. Onda aýdylany ýerine ýetiriň (ýa-da agentiňize tabşyryň), soňra `go`-ny ýene işlediň. [Sikle](/tk/docs/concepts/the-loop) serediň.

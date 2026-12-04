---
title: "Tez boshlash"
description: "Rails Anything'ni o'rnating, dasturlash agentingizda ro'yxatdan o'tkazing va migratsiyani boshlang."
---

# Tez boshlash

## Agentingizga topshiring

Buni Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot yoki Cline'ga kiriting:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Agent Rails Anything skill'ini yuklaydi, port bog'liq bo'lgan qarorlar haqida so'raydi va siz tanlagan nazorat nuqtalarida to'xtaydi.

## Yoki o'zingiz bajaring

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Ogohlantirish.** Yozib olish asl ilovaning haqiqiy kodini ishga tushiradi. Nusxada va test ma'lumotlar bazasi (`--db-reset "<command>"`) bilan ishlang. Uni hech qachon production ma'lumotlariga yo'naltirmang.

## Bitta buyruq: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Har bir ishga tushirish migratsiyani keyingi bosqichga o'tkazadi va `rails/port/TASK.md` yozadi. Unda aytilganini bajaring (yoki agentingizga topshiring), so'ng `go`ni yana ishga tushiring. [Sikl](/uz/docs/concepts/the-loop)ga qarang.

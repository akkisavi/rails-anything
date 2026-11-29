---
title: "Швидкий старт"
description: "Встановіть Ruby Anything, зареєструйте його у своєму агенті для кодування і почніть міграцію."
---

# Швидкий старт

## Доручіть це агенту

Вставте це в Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot або Cline:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Агент завантажує скіл Ruby Anything, ставить вам запитання про рішення, від яких залежить порт, і
зупиняється на обраних вами контрольних точках.

## Або зробіть це самі

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Увага.** Запис виконує справжній код оригіналу. Працюйте з копією і тестовою базою даних
> (`--db-reset "<command>"`). Ніколи не спрямовуйте його на продакшн-дані.

## Одна команда: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Кожен запуск переводить міграцію на наступний етап і пише `rails/port/TASK.md`. Зробіть те, що там
сказано (або доручіть агенту), і знову запустіть `go`. Див. [Цикл](/uk/docs/concepts/the-loop).

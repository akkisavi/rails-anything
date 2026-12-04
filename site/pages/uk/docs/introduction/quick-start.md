---
title: "Швидкий старт"
description: "Встановіть Rails Anything, зареєструйте його у своєму агенті для кодування і почніть міграцію."
---

# Швидкий старт

## Доручіть це агенту

Вставте це в Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot або Cline:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

Агент завантажує скіл Rails Anything, ставить вам запитання про рішення, від яких залежить порт, і
зупиняється на обраних вами контрольних точках.

## Або зробіть це самі

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Увага.** Запис виконує справжній код оригіналу. Працюйте з копією і тестовою базою даних
> (`--db-reset "<command>"`). Ніколи не спрямовуйте його на продакшн-дані.

## Одна команда: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Кожен запуск переводить міграцію на наступний етап і пише `rails/port/TASK.md`. Зробіть те, що там
сказано (або доручіть агенту), і знову запустіть `go`. Див. [Цикл](/uk/docs/concepts/the-loop).

---
title: "Быстрый старт"
description: "Установите Ruby Anything, подключите его к агенту для кодинга и начните миграцию."
---

# Быстрый старт

## Поручите это агенту

Вставьте это в Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot или Cline:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

Агент загружает скилл Ruby Anything, задаёт вам вопросы о решениях, от которых зависит порт, и
останавливается на выбранных вами контрольных точках.

## Или сделайте это сами

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Внимание.** Запись выполняет настоящий код оригинала. Работайте с копией и тестовой базой
> данных (`--db-reset "<command>"`). Никогда не направляйте его на продакшен-данные.

## Одна команда: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Каждый запуск переводит миграцию на следующий этап и пишет `rails/port/TASK.md`. Сделайте то, что
там написано (или поручите это агенту), затем снова запустите `go`. См. [Цикл работы](/ru/docs/concepts/the-loop).

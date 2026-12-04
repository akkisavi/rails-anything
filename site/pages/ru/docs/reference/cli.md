---
title: "CLI"
description: "Все команды rails-anything."
---

# CLI

| Команда | Что делает |
|---|---|
| `rails-anything go [-- <start command>]` | Переводит миграцию на следующий этап и пишет `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Где остановилась миграция: этап, следующий шаг, незавершённые юниты (только чтение; запускайте первым в новой сессии) |
| `rails-anything analyze <repo>` | План: маршруты, шаблоны, функции по волнам, зависимости, решения |
| `rails-anything bridge <repo> <unit>` | Каркас на Ruby для одной функции в `app/services` |
| `rails-anything record <repo> <unit>` | Записывает функцию оригинала на граничных случаях, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Воспроизводит кейсы на порте на Ruby (должно быть N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Готово — значит gate пройден |
| `rails-anything rules <repo> [--add "<rule>"]` | Поведение, которое вы исправили, сохраняется в каждой следующей части |
| `rails-anything drift <repo>` | Изменился ли оригинал с момента записи? |
| `rails-anything app record <repo> --http -- <start command>` | Записывает весь оригинал через HTTP (`--effect-env`, `--db-dump` для побочных эффектов) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Записывает CLI-инструмент |
| `rails-anything app front-door <repo>` | Rails-приложение, которое проксирует ещё не портированные маршруты |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Передаёт маршрут в Rails (`--command <name>` для CLI) |
| `rails-anything app replay <repo>` | Воспроизводит каждый HTTP-кейс через Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Доля fallback, подключённые маршруты, готовые юниты |
| `rails-anything app lift <repo>` | Убирает прокси, когда в оригинал больше ничего не уходит |
| `rails-anything setup \| doctor \| mcp` | Установка для агентов, проверка рантаймов, MCP-сервер |

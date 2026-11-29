---
title: "CLI"
description: "Все команды ruby-anything."
---

# CLI

| Команда | Что делает |
|---|---|
| `ruby-anything go [-- <start command>]` | Переводит миграцию на следующий этап и пишет `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Где остановилась миграция: этап, следующий шаг, незавершённые юниты (только чтение; запускайте первым в новой сессии) |
| `ruby-anything analyze <repo>` | План: маршруты, шаблоны, функции по волнам, зависимости, решения |
| `ruby-anything bridge <repo> <unit>` | Каркас на Ruby для одной функции в `app/services` |
| `ruby-anything record <repo> <unit>` | Записывает функцию оригинала на граничных случаях, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Воспроизводит кейсы на порте на Ruby (должно быть N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Готово — значит gate пройден |
| `ruby-anything rules <repo> [--add "<rule>"]` | Поведение, которое вы исправили, сохраняется в каждой следующей части |
| `ruby-anything drift <repo>` | Изменился ли оригинал с момента записи? |
| `ruby-anything app record <repo> --http -- <start command>` | Записывает весь оригинал через HTTP (`--effect-env`, `--db-dump` для побочных эффектов) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Записывает CLI-инструмент |
| `ruby-anything app front-door <repo>` | Rails-приложение, которое проксирует ещё не портированные маршруты |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Передаёт маршрут в Rails (`--command <name>` для CLI) |
| `ruby-anything app replay <repo>` | Воспроизводит каждый HTTP-кейс через Rails (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Доля fallback, подключённые маршруты, готовые юниты |
| `ruby-anything app lift <repo>` | Убирает прокси, когда в оригинал больше ничего не уходит |
| `ruby-anything setup \| doctor \| mcp` | Установка для агентов, проверка рантаймов, MCP-сервер |

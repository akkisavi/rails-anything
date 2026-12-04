---
title: "CLI"
description: "Усі команди rails-anything."
---

# CLI

| Команда | Що робить |
|---|---|
| `rails-anything go [-- <start command>]` | Переводить міграцію на наступний етап і пише `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Де зупинилася міграція: етап, наступний крок, незавершені юніти (лише читання; запускайте першим у новій сесії) |
| `rails-anything analyze <repo>` | План: маршрути, шаблони, функції за хвилями, залежності, рішення |
| `rails-anything bridge <repo> <unit>` | Каркас на Ruby для однієї функції в `app/services` |
| `rails-anything record <repo> <unit>` | Записує функцію оригіналу на граничних випадках, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Відтворює кейси на Ruby-порті (має бути N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Готово означає, що gate пройдено |
| `rails-anything rules <repo> [--add "<rule>"]` | Поведінка, яку ви виправили, і якої дотримується кожна наступна частина |
| `rails-anything drift <repo>` | Чи змінився оригінал після запису? |
| `rails-anything app record <repo> --http -- <start command>` | Записує весь оригінал через HTTP (`--effect-env`, `--db-dump` для побічних ефектів) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Записує CLI-інструмент |
| `rails-anything app front-door <repo>` | Rails-застосунок, що проксіює ще не портовані маршрути |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Передає маршрут у Rails (`--command <name>` для CLI) |
| `rails-anything app replay <repo>` | Відтворює кожен HTTP-кейс через Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Частка fallback, підключені маршрути, готові юніти |
| `rails-anything app lift <repo>` | Прибирає проксі, щойно до оригіналу нічого не потрапляє |
| `rails-anything setup \| doctor \| mcp` | Встановлення для агентів, перевірка середовищ виконання, MCP-сервер |

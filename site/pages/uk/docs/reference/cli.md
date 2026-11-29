---
title: "CLI"
description: "Усі команди ruby-anything."
---

# CLI

| Команда | Що робить |
|---|---|
| `ruby-anything go [-- <start command>]` | Переводить міграцію на наступний етап і пише `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Де зупинилася міграція: етап, наступний крок, незавершені юніти (лише читання; запускайте першим у новій сесії) |
| `ruby-anything analyze <repo>` | План: маршрути, шаблони, функції за хвилями, залежності, рішення |
| `ruby-anything bridge <repo> <unit>` | Каркас на Ruby для однієї функції в `app/services` |
| `ruby-anything record <repo> <unit>` | Записує функцію оригіналу на граничних випадках, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Відтворює кейси на Ruby-порті (має бути N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Готово означає, що gate пройдено |
| `ruby-anything rules <repo> [--add "<rule>"]` | Поведінка, яку ви виправили, і якої дотримується кожна наступна частина |
| `ruby-anything drift <repo>` | Чи змінився оригінал після запису? |
| `ruby-anything app record <repo> --http -- <start command>` | Записує весь оригінал через HTTP (`--effect-env`, `--db-dump` для побічних ефектів) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Записує CLI-інструмент |
| `ruby-anything app front-door <repo>` | Rails-застосунок, що проксіює ще не портовані маршрути |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Передає маршрут у Rails (`--command <name>` для CLI) |
| `ruby-anything app replay <repo>` | Відтворює кожен HTTP-кейс через Rails (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Частка fallback, підключені маршрути, готові юніти |
| `ruby-anything app lift <repo>` | Прибирає проксі, щойно до оригіналу нічого не потрапляє |
| `ruby-anything setup \| doctor \| mcp` | Встановлення для агентів, перевірка середовищ виконання, MCP-сервер |

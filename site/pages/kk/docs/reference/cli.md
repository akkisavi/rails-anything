---
title: "CLI"
description: "Барлық rails-anything командалары."
---

# CLI

| Команда | Не істейді |
|---|---|
| `rails-anything go [-- <start command>]` | Көшіруді келесі кезеңге өткізіп, `rails/port/TASK.md` жазады |
| `rails-anything status [<repo>] [--json]` | Көшіру қай жерде тоқтады: кезең, келесі қадам, ашық бірліктер (тек оқиды; жаңа сессияда алдымен іске қосыңыз) |
| `rails-anything analyze <repo>` | Жоспар: маршруттар, шаблондар, толқындардағы функциялар, тәуелділіктер, шешімдер |
| `rails-anything bridge <repo> <unit>` | `app/services` ішінде бір функцияға арналған Ruby қаңқасы |
| `rails-anything record <repo> <unit>` | Түпнұсқа функцияны шеткі жағдайларда жазады, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Жағдайларды Ruby нұсқасына қарсы қайта ойнатады (N/N болуы керек) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Дайын дегеніміз gate-тен өту |
| `rails-anything rules <repo> [--add "<rule>"]` | Сіз түзеткен, кейінгі әр бөлікте сақталатын әрекет |
| `rails-anything drift <repo>` | Түпнұсқа жазылғаннан кейін өзгерді ме? |
| `rails-anything app record <repo> --http -- <start command>` | Бүкіл түпнұсқаны HTTP арқылы жазады (жанама әсерлер үшін `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI құралын жазады |
| `rails-anything app front-door <repo>` | Әлі көшірілмеген маршруттарды түпнұсқаға бағыттайтын Rails қолданбасы |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Маршрутты Rails-ке береді (CLI үшін `--command <name>`) |
| `rails-anything app replay <repo>` | Әр HTTP жағдайын Rails арқылы қайта ойнатады (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback үлесі, қосылған маршруттар, дайын unit-тер |
| `rails-anything app lift <repo>` | Ештеңе түпнұсқаға бағытталмағанда проксиді алып тастайды |
| `rails-anything setup \| doctor \| mcp` | Агенттерге орнату, орындау орталарын тексеру, MCP сервері |

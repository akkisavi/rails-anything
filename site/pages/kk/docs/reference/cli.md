---
title: "CLI"
description: "Барлық ruby-anything командалары."
---

# CLI

| Команда | Не істейді |
|---|---|
| `ruby-anything go [-- <start command>]` | Көшіруді келесі кезеңге өткізіп, `rails/port/TASK.md` жазады |
| `ruby-anything status [<repo>] [--json]` | Көшіру қай жерде тоқтады: кезең, келесі қадам, ашық бірліктер (тек оқиды; жаңа сессияда алдымен іске қосыңыз) |
| `ruby-anything analyze <repo>` | Жоспар: маршруттар, шаблондар, толқындардағы функциялар, тәуелділіктер, шешімдер |
| `ruby-anything bridge <repo> <unit>` | `app/services` ішінде бір функцияға арналған Ruby қаңқасы |
| `ruby-anything record <repo> <unit>` | Түпнұсқа функцияны шеткі жағдайларда жазады, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Жағдайларды Ruby нұсқасына қарсы қайта ойнатады (N/N болуы керек) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Дайын дегеніміз gate-тен өту |
| `ruby-anything rules <repo> [--add "<rule>"]` | Сіз түзеткен, кейінгі әр бөлікте сақталатын әрекет |
| `ruby-anything drift <repo>` | Түпнұсқа жазылғаннан кейін өзгерді ме? |
| `ruby-anything app record <repo> --http -- <start command>` | Бүкіл түпнұсқаны HTTP арқылы жазады (жанама әсерлер үшін `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI құралын жазады |
| `ruby-anything app front-door <repo>` | Әлі көшірілмеген маршруттарды түпнұсқаға бағыттайтын Rails қолданбасы |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Маршрутты Rails-ке береді (CLI үшін `--command <name>`) |
| `ruby-anything app replay <repo>` | Әр HTTP жағдайын Rails арқылы қайта ойнатады (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback үлесі, қосылған маршруттар, дайын unit-тер |
| `ruby-anything app lift <repo>` | Ештеңе түпнұсқаға бағытталмағанда проксиді алып тастайды |
| `ruby-anything setup \| doctor \| mcp` | Агенттерге орнату, орындау орталарын тексеру, MCP сервері |

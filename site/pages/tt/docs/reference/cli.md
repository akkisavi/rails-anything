---
title: "CLI"
description: "Барлык ruby-anything командалары."
---

# CLI

| Команда | Нәрсә эшли |
|---|---|
| `ruby-anything go [-- <start command>]` | Күчерүне киләсе этапка күчерә һәм `rails/port/TASK.md` яза |
| `ruby-anything status [<repo>] [--json]` | Күчерү кайда туктады: этап, киләсе адым, ачык берәмлекләр (уку гына; яңа сессиядә беренче эшләтегез) |
| `ruby-anything analyze <repo>` | План: маршрутлар, шаблоннар, дулкыннардагы функцияләр, бәйлелекләр, карарлар |
| `ruby-anything bridge <repo> <unit>` | `app/services` эчендә бер функция өчен Ruby каркасы |
| `ruby-anything record <repo> <unit>` | Оригинал функцияне чик очракларында яздыра, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Очракларны Ruby күчермәсенә каршы кабат уйната (N/N булырга тиеш) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Әзер дигән сүз gate узган дигәнне аңлата |
| `ruby-anything rules <repo> [--add "<rule>"]` | Сез төзәткән һәм киләсе һәр өлештә саклана торган тәртип |
| `ruby-anything drift <repo>` | Оригинал яздырылганнан соң үзгәрдеме? |
| `ruby-anything app record <repo> --http -- <start command>` | Бөтен оригиналны HTTP аша яздыра (ян тәэсирләр өчен `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI коралын яздыра |
| `ruby-anything app front-door <repo>` | Әле күчерелмәгән маршрутларны оригиналга юнәлтүче Rails кушымтасы |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Маршрутны Rails-ка бирә (CLI өчен `--command <name>`) |
| `ruby-anything app replay <repo>` | Һәр HTTP очрагын Rails аша кабат уйната (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback өлеше, тоташтырылган маршрутлар, тәмамланган unit-лар |
| `ruby-anything app lift <repo>` | Бернәрсә дә оригиналга юнәлтелмәгәч, проксины бетерә |
| `ruby-anything setup \| doctor \| mcp` | Агентлар өчен урнаштыру, башкару мохитләрен тикшерү, MCP серверы |

---
title: "CLI"
description: "Барлык rails-anything командалары."
---

# CLI

| Команда | Нәрсә эшли |
|---|---|
| `rails-anything go [-- <start command>]` | Күчерүне киләсе этапка күчерә һәм `rails/port/TASK.md` яза |
| `rails-anything status [<repo>] [--json]` | Күчерү кайда туктады: этап, киләсе адым, ачык берәмлекләр (уку гына; яңа сессиядә беренче эшләтегез) |
| `rails-anything analyze <repo>` | План: маршрутлар, шаблоннар, дулкыннардагы функцияләр, бәйлелекләр, карарлар |
| `rails-anything bridge <repo> <unit>` | `app/services` эчендә бер функция өчен Ruby каркасы |
| `rails-anything record <repo> <unit>` | Оригинал функцияне чик очракларында яздыра, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Очракларны Ruby күчермәсенә каршы кабат уйната (N/N булырга тиеш) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Әзер дигән сүз gate узган дигәнне аңлата |
| `rails-anything rules <repo> [--add "<rule>"]` | Сез төзәткән һәм киләсе һәр өлештә саклана торган тәртип |
| `rails-anything drift <repo>` | Оригинал яздырылганнан соң үзгәрдеме? |
| `rails-anything app record <repo> --http -- <start command>` | Бөтен оригиналны HTTP аша яздыра (ян тәэсирләр өчен `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI коралын яздыра |
| `rails-anything app front-door <repo>` | Әле күчерелмәгән маршрутларны оригиналга юнәлтүче Rails кушымтасы |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Маршрутны Rails-ка бирә (CLI өчен `--command <name>`) |
| `rails-anything app replay <repo>` | Һәр HTTP очрагын Rails аша кабат уйната (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback өлеше, тоташтырылган маршрутлар, тәмамланган unit-лар |
| `rails-anything app lift <repo>` | Бернәрсә дә оригиналга юнәлтелмәгәч, проксины бетерә |
| `rails-anything setup \| doctor \| mcp` | Агентлар өчен урнаштыру, башкару мохитләрен тикшерү, MCP серверы |

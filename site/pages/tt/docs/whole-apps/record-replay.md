---
title: "Яздыру һәм кабат уйнау"
description: "Һәр HTTP соравының җавабын, ян тәэсирләре белән бергә яздырыгыз һәм Rails аша кабат уйнатыгыз."
---

# Яздыру һәм кабат уйнау

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Башлау командасы `PORT` үзгәрүчесен укый яки `{port}` куллана (порт тотрыклы булса `--port`). Параметрсыз GET маршрутлары кодтан табыла; калганы `inputs.jsonl` файлыннан килә (һәр юлда `{"name", "method", "path", "headers", "body"}`).

Һәр очрак статусны, юнәлтүләрне, JSON һәм бит текстын саклый. **Һәр GET ике тапкыр эшли**: эшләтүләр арасында үзгәргән кыйммәтләр `[..]` алыштыргычларына әйләнә.

## Ян тәэсирләр

Картадан түләү алуны яки чек җибәрүне оныткан күчермә тикшерүдән үтмәскә тиеш:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` кушымтаның үз көйләвен һәр чакыруны яздыра торган җирле алыштыргычка юнәлтә: `http`, `smtp`, `smtp_host` һәм `smtp_port`. `--db-dump` GET булмаган һәр сораудан соң эшли һәм аның юллары очракның бер өлеше була. Replay Rails кушымтасы өчен шул ук үзгәрүчәннәрне билгели; Rails кушымтасы да аларны укырга тиеш.

## CLI кушымталары

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Чакыруларны `cli.jsonl` эчендә санап чыгыгыз (`{"name", "args": [...], "stdin", "env"}`). Һәркайсы репозиторийның вакытлы күчермәсендә ике тапкыр эшли; чыгу коды, stdout, stderr һәм язылган файллар очракны тәшкил итә.

## Кабат уйнау

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Битләр күренгән текст буенча чагыштырыла, шуңа markup яңа булса да, һәр башлык, тамга, бәя һәм буш халәт сакланырга тиеш. JSON төгәл туры килергә тиеш.

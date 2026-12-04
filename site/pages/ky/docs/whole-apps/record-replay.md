---
title: "Жазуу жана кайра ойнотуу"
description: "Ар бир HTTP сурамынын жообун, терс таасирлерин кошо жазып, Rails аркылуу кайра ойнотуңуз."
---

# Жазуу жана кайра ойнотуу

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Баштоо буйругу `PORT` окуйт же `{port}` колдонот (бекитилген болсо `--port`). Параметрсиз GET маршруттары коддон табылат; калгандары `inputs.jsonl` файлынан алынат (ар бир сапта `{"name", "method", "path", "headers", "body"}`).

Ар бир учур статус, багыттоолор, JSON жана барактын текстин сактайт. **Ар бир GET эки жолу иштейт**: иштетүүлөрдүн ортосунда өзгөргөн маанилер `[..]` wildcard болуп калат.

## Терс таасирлер

Картадан акча алууну же дүмүрчөктү жөнөтүүнү унуткан порт текшерүүдөн өтпөшү керек:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` тиркеменин өз жөндөөсүн ар бир чакырууну жазган жергиликтүү алмаштыргычка багыттайт: `http`, `smtp`, `smtp_host` жана `smtp_port`. `--db-dump` GET эмес ар бир сурамдан кийин иштеп, анын саптары учурдун бир бөлүгү болот. Replay Rails тиркемеси үчүн ошол эле өзгөрмөлөрдү коёт; тиркеме аларды окушу керек.

## CLI тиркемелери

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Чакырууларды `cli.jsonl` ичинде көрсөтүңүз (`{"name", "args": [...], "stdin", "env"}`). Ар бири репозиторийдин убактылуу көчүрмөсүндө эки жолу иштейт; чыгуу коду, stdout, stderr жана жазылган файлдар учурду түзөт.

## Кайра ойнотуу

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Барактар көрүнгөн текст боюнча салыштырылат: белгилөө жаңы болгону менен ар бир аталыш, энбелги, баа жана бош абал сакталышы керек. JSON так дал келиши керек.

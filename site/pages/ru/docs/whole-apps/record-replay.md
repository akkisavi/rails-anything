---
title: "Запись и воспроизведение"
description: "Запишите, что отвечает каждый HTTP-запрос, включая побочные эффекты, и воспроизведите это через Rails."
---

# Запись и воспроизведение

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Команда запуска читает `PORT` или использует `{port}` (`--port`, если порт фиксирован). GET-маршруты
без параметров находятся по коду; всё остальное берётся из `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` в каждой строке).

Каждый кейс сохраняет статус, редиректы, JSON и текст страницы. **Каждый GET выполняется дважды**:
значения, которые меняются между запусками, становятся шаблонами `[..]`.

## Побочные эффекты

Порт, который забыл списать деньги с карты или отправить чек, должен падать:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` направляет собственную настройку приложения на локальную заглушку, которая
записывает каждый вызов: `http`, `smtp`, `smtp_host` и `smtp_port`. `--db-dump` выполняется после каждого
не-GET-запроса, и его строки становятся частью кейса. При воспроизведении те же переменные задаются для
Rails-приложения, и оно тоже должно их читать.

## CLI-приложения

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Перечислите вызовы в `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Каждый выполняется дважды
во временной копии репозитория; код выхода, stdout, stderr и записанные файлы составляют кейс.

## Воспроизведение

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Страницы сравниваются по видимому тексту, поэтому разметка новая, но каждый заголовок, подпись, цена и
пустое состояние должны остаться на месте. JSON должен совпадать точно.

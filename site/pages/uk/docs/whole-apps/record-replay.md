---
title: "Запис і відтворення"
description: "Запишіть, що відповідає кожен HTTP-запит, разом із побічними ефектами, і відтворіть це через Rails."
---

# Запис і відтворення

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Команда запуску читає `PORT` або використовує `{port}` (`--port`, якщо порт фіксований). GET-маршрути
без параметрів знаходяться в коді; усе інше береться з `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` на рядок).

Кожен кейс зберігає статус, редиректи, JSON і текст сторінки. **Кожен GET виконується двічі**:
значення, що змінюються між запусками, стають wildcard-шаблонами `[..]`.

## Побічні ефекти

Порт, який забуває списати кошти з картки або надіслати чек, має не пройти:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` спрямовує власне налаштування застосунку на локальну заглушку, яка записує
кожен виклик: `http`, `smtp`, `smtp_host` і `smtp_port`. `--db-dump` виконується після кожного
не-GET запиту, і його рядки стають частиною кейсу. Відтворення встановлює ті самі змінні для
Rails-застосунку, який теж має їх читати.

## CLI-застосунки

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Перелічіть виклики в `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Кожен виконується двічі
в тимчасовій копії репозиторію; код виходу, stdout, stderr і файли, які він пише, становлять кейс.

## Відтворення

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Сторінки порівнюються за видимим текстом, тож розмітка нова, але кожен заголовок, підпис, ціна й
порожній стан мають залишитися. JSON має збігатися точно.

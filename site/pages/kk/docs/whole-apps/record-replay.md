---
title: "Жазу және қайта ойнату"
description: "Әр HTTP сұрауының жауабын, соның ішінде жанама әсерлерін жазып, Rails арқылы қайта ойнатыңыз."
---

# Жазу және қайта ойнату

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Іске қосу командасы `PORT` айнымалысын оқиды немесе `{port}` пайдаланады (порт бекітілсе `--port`). Параметрлері жоқ GET маршруттары кодтан анықталады; қалғанының бәрі `inputs.jsonl` файлынан алынады (әр жолда `{"name", "method", "path", "headers", "body"}`).

Әр жағдай статус, қайта бағыттаулар, JSON және бет мәтінін сақтайды. **Әр GET екі рет орындалады**: іске қосулар арасында өзгерген мәндер `[..]` алмастырғыштарына айналады.

## Жанама әсерлер

Картадан төлем алуды немесе түбіртек жіберуді ұмытқан көшіру сәтсіз болуы керек:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` қолданбаның өз параметрін әр шақыруды жазатын жергілікті алмастырғышқа бағыттайды: `http`, `smtp`, `smtp_host` және `smtp_port`. `--db-dump` GET емес әр сұраудан кейін орындалады және оның жолдары жағдайдың бір бөлігі болады. Replay Rails қолданбасы үшін дәл сол айнымалыларды орнатады; Rails қолданбасы да оларды оқуы керек.

## CLI қолданбалары

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Шақыруларды `cli.jsonl` ішінде тізімдеңіз (`{"name", "args": [...], "stdin", "env"}`). Әрқайсысы репозиторийдің уақытша көшірмесінде екі рет орындалады; шығу коды, stdout, stderr және жазылған файлдар жағдайды құрайды.

## Қайта ойнату

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Беттер көрінетін мәтін бойынша салыстырылады, сондықтан markup жаңа болғанымен, әр тақырып, белгі, баға және бос күй сақталуы керек. JSON толық сәйкес келуі тиіс.

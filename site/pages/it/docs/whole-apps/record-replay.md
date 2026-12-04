---
title: "Record e replay"
description: "Registra cosa risponde ogni richiesta HTTP, effetti collaterali inclusi, e riesegui tutto attraverso Rails."
---

# Record e replay

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Il comando di avvio legge `PORT` o usa `{port}` (`--port` se è fissa). Le route GET senza
parametri vengono scoperte dal codice; tutto il resto arriva da `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` per riga).

Ogni caso salva status, redirect, JSON e testo della pagina. **Ogni GET viene eseguita due volte**:
i valori che cambiano tra un'esecuzione e l'altra diventano wildcard `[..]`.

## Effetti collaterali

Un port che dimentica di addebitare la carta o di inviare la ricevuta deve fallire:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` punta l'impostazione dell'app verso un sostituto locale che registra ogni
chiamata: `http`, `smtp`, `smtp_host` e `smtp_port`. `--db-dump` viene eseguito dopo ogni richiesta
non GET, e le sue righe fanno parte del caso. Il replay imposta le stesse variabili per l'app
Rails, che deve leggerle anche lei.

## App CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Elenca le invocazioni in `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Ognuna viene
eseguita due volte in una copia usa e getta del repo; exit code, stdout, stderr e i file che scrive
costituiscono il caso.

## Replay

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Le pagine vengono confrontate per testo visibile, quindi il markup è nuovo ma ogni heading, label,
prezzo e stato vuoto deve esserci ancora. Il JSON deve coincidere esattamente.

---
title: "Record und Replay"
description: "Zeichne auf, was jeder HTTP-Request antwortet, inklusive Seiteneffekten, und spiele es über Rails ab."
---

# Record und Replay

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Der Startbefehl liest `PORT` oder verwendet `{port}` (`--port`, wenn er fest ist). GET-Routen ohne
Parameter werden aus dem Code ermittelt; alles andere kommt aus `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` pro Zeile).

Jeder Fall speichert Status, Redirects, JSON und Seitentext. **Jeder GET läuft zweimal**: Werte,
die sich zwischen den Läufen ändern, werden zu `[..]`-Wildcards.

## Seiteneffekte

Ein Port, der vergisst, die Karte zu belasten oder die Quittung zu senden, muss scheitern:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` richtet die eigene Einstellung der App auf einen lokalen Ersatz, der jeden
Aufruf aufzeichnet: `http`, `smtp`, `smtp_host` und `smtp_port`. `--db-dump` läuft nach jedem
Nicht-GET-Request, und seine Zeilen gehören zum Fall. Replay setzt dieselben Variablen für die
Rails-App, die sie ebenfalls lesen muss.

## CLI-Apps

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Liste die Aufrufe in `cli.jsonl` auf (`{"name", "args": [...], "stdin", "env"}`). Jeder läuft
zweimal in einer Wegwerfkopie des Repos; Exit-Code, stdout, stderr und die geschriebenen Dateien
bilden den Fall.

## Replay

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Seiten werden anhand des sichtbaren Texts verglichen: Das Markup ist neu, aber jede Überschrift,
jedes Label, jeder Preis und jeder Empty State muss noch da sein. JSON muss exakt übereinstimmen.

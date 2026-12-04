---
title: "Grabar y reproducir"
description: "Graba lo que responde cada petición HTTP, efectos secundarios incluidos, y reprodúcelo a través de Rails."
---

# Grabar y reproducir

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

El comando de arranque lee `PORT` o usa `{port}` (`--port` si es fijo). Las rutas GET sin
parámetros se descubren a partir del código; todo lo demás sale de `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` por línea).

Cada caso guarda el estado, las redirecciones, el JSON y el texto de la página. **Cada GET se
ejecuta dos veces**: los valores que cambian entre ejecuciones se convierten en comodines `[..]`.

## Efectos secundarios

Un port que se olvida de cobrar la tarjeta o de enviar el recibo tiene que fallar:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` apunta la propia configuración de la app a un sustituto local que graba
cada llamada: `http`, `smtp`, `smtp_host` y `smtp_port`. `--db-dump` se ejecuta después de cada
petición que no sea GET, y sus filas forman parte del caso. Replay establece las mismas variables
para la app Rails, que también tiene que leerlas.

## Apps de CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Lista las invocaciones en `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Cada una se
ejecuta dos veces en una copia desechable del repo; el código de salida, stdout, stderr y los
archivos que escribe forman el caso.

## Replay

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Las páginas se comparan por su texto visible, así que el markup es nuevo, pero cada encabezado,
etiqueta, precio y estado vacío tiene que seguir ahí. El JSON tiene que coincidir exactamente.

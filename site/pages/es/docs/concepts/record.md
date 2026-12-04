---
title: "Record"
description: "Graba lo que la función original devuelve, lanza e imprime."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` ejecuta el original con entradas generadas y proporcionadas, y guarda lo que cada llamada
devuelve, lanza e imprime en `rails/port/cases/*.jsonl`. Estos casos son la especificación con la
que tiene que coincidir el port.

## Tus tests se convierten en casos

`--from-tests -- <test command>` ejecuta la propia suite del original con la función instrumentada
(Python, TypeScript, JavaScript), y cada llamada distinta que hace se convierte en un caso junto a
los generados (`--no-generate` para quedarte solo con esos). Después, el archivo fuente se restaura
byte a byte, incluso tras un fallo.

## El reloj

Cuando la función lee el reloj (`datetime.now`, `Date.now`, `time.time`, `date.today`), graba con
`--pin-clock`. El original ve entonces 2026-01-01T00:00:00Z, y `diff` ejecuta el port con
`Time.now`, `Date.today` y `DateTime.now` congelados en el mismo instante.

Los números aleatorios no pueden coincidir entre lenguajes: en su lugar, convierte el valor
aleatorio en un argumento (o inyecta un generador).

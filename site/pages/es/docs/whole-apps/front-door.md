---
title: "Front door y wire"
description: "Pon Rails delante del original y mueve las rutas de una en una."
---

# Front door y wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` crea la app Rails en `rails/`, añade daisyUI e instala un pequeño middleware de Rack
que envía por proxy al original (`RAILS_ANYTHING_ORIGINAL_URL`) cada petición que Rails no gestiona.

La **tasa de fallback** es la proporción de casos grabados que todavía responde el original. Solo
puede bajar.

## Conectar una ruta

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Una por método y path (`ANY /admin/*` para un prefijo). Cada ruta conectada tiene un interruptor de
emergencia: `RAILS_ANYTHING_UNIT_<NAME>=original` la devuelve al original.

Para cada ruta: porta las unidades a las que llama, el modelo sobre la misma tabla, la acción del
controlador con el mismo path, parámetros, códigos de estado, redirecciones y forma del JSON, y
después la vista. Conéctala, y `app replay` tiene que volver a dar 100% con una tasa de fallback
más baja.

## Herramientas de CLI

El front door de una CLI es `rails/bin/<name>`: un comando conectado con `app wire <repo> <unit> --command
<name>` se ejecuta en Rails, y cualquier otra invocación ejecuta el original.

## Estado

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

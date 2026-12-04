---
title: "Front door e wire"
description: "Metti Rails davanti all'originale e sposta le route una alla volta."
---

# Front door e wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` crea l'app Rails in `rails/`, aggiunge daisyUI e installa un piccolo middleware Rack
che inoltra all'originale (`RAILS_ANYTHING_ORIGINAL_URL`) ogni richiesta che Rails non gestisce.

Il **tasso di fallback** è la quota di casi registrati a cui risponde ancora l'originale. Può solo
scendere.

## Collegare una route

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Una per metodo e path (`ANY /admin/*` per un prefisso). Ogni route collegata ha un kill switch:
`RAILS_ANYTHING_UNIT_<NAME>=original` la rimanda all'originale.

Per ogni route: porta le unità che chiama, il model sulla stessa tabella, l'action del controller
con lo stesso path, gli stessi parametri, status code, redirect e la stessa forma del JSON, poi la
view. Collegala, e `app replay` deve tornare al 100% con un tasso di fallback più basso.

## Tool CLI

La front door di una CLI è `rails/bin/<name>`: un comando collegato con `app wire <repo> <unit> --command
<name>` gira in Rails, ogni altra invocazione esegue l'originale.

## Stato

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

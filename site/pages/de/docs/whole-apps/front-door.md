---
title: "Front Door und Wire"
description: "Stell Rails vor das Original und übernimm die Routen eine nach der anderen."
---

# Front Door und Wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` legt die Rails-App in `rails/` an, fügt daisyUI hinzu und installiert eine kleine
Rack-Middleware, die jeden Request, den Rails nicht selbst übernimmt, per Proxy an das Original
weiterleitet (`RAILS_ANYTHING_ORIGINAL_URL`).

Die **Fallback-Rate** ist der Anteil der aufgezeichneten Fälle, die noch das Original beantwortet.
Sie sinkt nur.

## Eine Route verdrahten

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Eine pro Methode und Pfad (`ANY /admin/*` für ein Präfix). Jede verdrahtete Route hat einen
Kill Switch: `RAILS_ANYTHING_UNIT_<NAME>=original` schickt sie zurück ans Original.

Für jede Route: Portiere die Units, die sie aufruft, das Model auf derselben Tabelle, die
Controller-Action mit demselben Pfad, denselben Params, Statuscodes, Redirects und derselben
JSON-Struktur, dann die View. Verdrahte sie, und `app replay` muss wieder bei 100% liegen, mit
einer niedrigeren Fallback-Rate.

## CLI-Tools

Die Front Door einer CLI ist `rails/bin/<name>`: Ein Befehl, der mit `app wire <repo> <unit> --command
<name>` verdrahtet ist, läuft in Rails, jeder andere Aufruf führt das Original per exec aus.

## Status

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

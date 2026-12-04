---
title: "Front door һәм wire"
description: "Rails-ны оригинал алдына куегыз һәм маршрутларны берәм-берәм күчерегез."
---

# Front door һәм wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` Rails кушымтасын `rails/` эчендә ясый, daisyUI өсти һәм Rails үзенә алмаган һәр сорауны оригиналга (`RAILS_ANYTHING_ORIGINAL_URL`) юнәлтә торган кечкенә Rack middleware урнаштыра.

**Fallback өлеше** — язылган очракларның әле дә оригинал җавап бирә торган өлеше. Ул кими генә.

## Маршрутны wire белән тоташтыру

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Һәр метод һәм юл өчен берсе (`ANY /admin/*` префикс өчен). Һәр тоташтырылган маршрутның авария сүндергече бар: `RAILS_ANYTHING_UNIT_<NAME>=original` аны оригиналга кире җибәрә.

Һәр маршрут өчен ул чакырган unit-ларны, шул ук таблицадагы модельне, бер үк юл, параметрлар, статус кодлары, юнәлтүләр һәм JSON структурасы булган controller action-ны, аннары view-ны күчерегез. Аны wire белән тоташтырыгыз; `app replay` fallback өлеше кимегән килеш яңадан 100% булырга тиеш.

## CLI кораллары

CLI өчен front door — `rails/bin/<name>`: `app wire <repo> <unit> --command <name>` белән тоташтырылган команда Rails эчендә эшли, калган барлык чакырулар оригиналны эшләтә.

## Халәт

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

---
title: "Lift һәм күчү"
description: "Бернәрсә дә оригиналга юнәлтелмәгәч, проксины бетерегез һәм күчегез."
---

# Lift һәм күчү

Fallback өлеше 0 булганда һәм һәр unit `gate` узганда:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Нәтиҗәдә чиста Rails кушымтасы кала.

## Lift-тан соң

Rails кушымтасы оригинал структурасын кабатларга тиеш түгел. Соңрак аны үзгәртеп корырга була (RESTful ресурслар, concern-нар, form объектлары, оригинал polling кулланган урыннарда Turbo Streams): берьюлы бер үзгәреш кертегез һәм һәр үзгәрештән соң replay тикшерүен уздырыгыз.

## Күчү

Күчү турында сез карар итәсез. Оригинал эшләнүен дәвам иткәндә CI эчендә `app replay`, `bin/rails test` һәм `drift` эшләтегез. Сез генә башкара алган адымнар өчен (DNS, серләр, production deploy, оригиналны туктату) агент `rails/port/cutover.sh` яза: бу интерактив скрипт берьюлы бер адымны күрсәтә һәм һәр адымда кире кайту юлын тәкъдим итә.

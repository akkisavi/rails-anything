---
title: "Front door жана wire"
description: "Railsти түп нусканын алдына коюп, маршруттарды бирден көчүрүңүз."
---

# Front door жана wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` `rails/` ичинде Rails тиркемесин түзөт, daisyUI кошот жана Railsке таандык эмес ар бир сурамды түп нускага (`RAILS_ANYTHING_ORIGINAL_URL`) прокси аркылуу жөнөткөн чакан Rack middleware орнотот.

**Fallback көрсөткүчү** — түп нуска дагы эле жооп берген жазылган учурлардын үлүшү. Ал төмөндөй гана берет.

## Маршрутту туташтыруу

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Ар бир метод жана жол үчүн бирден (`ANY /admin/*` префикс үчүн). Ар бир туташкан маршрутта kill switch бар:
`RAILS_ANYTHING_UNIT_<NAME>=original` аны кайра түп нускага жөнөтөт.

Ар бир маршрут үчүн ал чакырган юниттерди, ошол эле таблицадагы моделди, бирдей жол, параметрлер, статус коддору, redirect жана JSON түзүлүшү бар controller action'ду, андан соң view'ду көчүрүңүз. Аны туташтыргандан кийин `app replay` кайра 100% болуп, fallback көрсөткүчү төмөндөшү керек.

## CLI куралдары

CLI үчүн front door — `rails/bin/<name>`: `app wire <repo> <unit> --command
<name>` менен туташкан буйрук Railsте иштейт, калган чакыруулар түп нусканы аткарат.

## Абал

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

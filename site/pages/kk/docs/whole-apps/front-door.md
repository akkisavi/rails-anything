---
title: "Front door және wire"
description: "Rails-ті түпнұсқаның алдына қойып, маршруттарды бір-бірден көшіріңіз."
---

# Front door және wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` Rails қолданбасын `rails/` ішінде жасайды, daisyUI қосады және Rails иеленбейтін әр сұрауды түпнұсқаға (`RAILS_ANYTHING_ORIGINAL_URL`) бағыттайтын шағын Rack middleware орнатады.

**Fallback үлесі** — жазылған жағдайлардың әлі де түпнұсқа жауап беретін бөлігі. Ол тек азаяды.

## Маршрутты wire арқылы қосу

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Әр әдіс пен жолға біреуінен (`ANY /admin/*` префикс үшін). Әр қосылған маршрутта авариялық ажыратқыш бар: `RAILS_ANYTHING_UNIT_<NAME>=original` оны түпнұсқаға қайта бағыттайды.

Әр маршрут үшін ол шақыратын unit-терді, сол кестедегі модельді, бірдей жолы, параметрлері, статус кодтары, қайта бағыттаулары мен JSON құрылымы бар controller action-ды, содан кейін view-ды көшіріңіз. Оны wire арқылы қосыңыз; `app replay` fallback үлесі төмендеп, қайтадан 100% болуы керек.

## CLI құралдары

CLI үшін front door — `rails/bin/<name>`: `app wire <repo> <unit> --command <name>` арқылы қосылған команда Rails ішінде орындалады, қалған барлық шақыру түпнұсқаны іске қосады.

## Күйі

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

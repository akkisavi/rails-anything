---
title: "Front door we wire"
description: "Rails-i asyl programmanyň öňünde ýerleşdiriň we route'lary birin-birin geçiriň."
---

# Front door we wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` `rails/` içinde Rails programmasyny döredýär, daisyUI goşýar we Rails-iň eýeçilik etmeýän ähli isleglerini asyl programma (`RAILS_ANYTHING_ORIGINAL_URL`) proksileýän kiçi Rack middleware gurnaýar.

**Gaýdyş paýy** — ýazylan ýagdaýlaryň henizem asyl programmanyň jogap berýän bölegi. Ol diňe azalýar.

## Route-y birikdirmek

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Her metod we ýol üçin bir sany (prefiks üçin `ANY /admin/*`). Her birikdirilen route-yň öçüriji açary bar: `RAILS_ANYTHING_UNIT_<NAME>=original` ony asyl programma gaýtarýar.

Her route üçin: onuň çagyrýan unit'lerini, şol bir tablisadaky modeli, şol bir ýol, params, status kodlary, ugrukdyrmalar we JSON gurluşy bolan controller action-y, soňra view-y geçiriň. Ony birikdiriň; `app replay` ýene 100% bolmaly we gaýdyş paýy azalmaly.

## CLI gurallary

CLI-niň front door-y `rails/bin/<name>`: `app wire <repo> <unit> --command <name>` bilen birikdirilen buýruk Rails-de işleýär, beýleki çagyrmalar asyl programmany exec edýär.

## Ýagdaý

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

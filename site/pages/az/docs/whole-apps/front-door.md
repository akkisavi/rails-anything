---
title: "Front door və wire"
description: "Rails-i orijinalın qarşısına qoyun və marşrutları bir-bir köçürün."
---

# Front door və wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` Rails tətbiqini `rails/` daxilində yaradır, daisyUI əlavə edir və Rails-in idarə etmədiyi hər sorğunu orijinala (`RAILS_ANYTHING_ORIGINAL_URL`) yönləndirən kiçik Rack middleware quraşdırır.

**Fallback payı** qeydə alınmış hallardan hələ də orijinalın cavablandırdığı hissədir. Bu göstərici yalnız azalır.

## Marşrutu wire edin

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Hər metod və yol üçün biri (`ANY /admin/*` prefiks üçün). Hər wire edilmiş marşrutun təcili söndürmə açarı var: `RAILS_ANYTHING_UNIT_<NAME>=original` onu yenidən orijinala yönləndirir.

Hər marşrut üçün onun çağırdığı unit-ləri, eyni cədvəldəki modeli, eyni yol, params, status kodları, yönləndirmələr və JSON quruluşuna malik controller action-u, sonra isə view-u köçürün. Onu wire edin; `app replay` daha az fallback payı ilə yenidən 100% olmalıdır.

## CLI alətləri

CLI üçün front door `rails/bin/<name>` faylıdır: `app wire <repo> <unit> --command <name>` ilə bağlanan əmr Rails-də işləyir, bütün digər çağırışlar orijinalı işlədir.

## Status

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

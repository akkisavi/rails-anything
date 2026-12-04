---
title: "Front door va wire"
description: "Rails'ni asl ilova oldiga qo'ying va route'larni birma-bir ko'chiring."
---

# Front door va wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` `rails/` ichida Rails ilovasini yaratadi, daisyUI qo'shadi va Rails boshqarmaydigan barcha so'rovlarni asl ilovaga (`RAILS_ANYTHING_ORIGINAL_URL`) proksilaydigan kichik Rack middleware o'rnatadi.

**Qaytish ulushi** — yozilgan holatlarning hanuz asl ilova javob beradigan qismi. U faqat kamayadi.

## Route'ni ulash

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Har bir metod va yo'l uchun bittadan (prefiks uchun `ANY /admin/*`). Har bir ulangan route'da o'chirish kaliti bor: `RAILS_ANYTHING_UNIT_<NAME>=original` uni yana asl ilovaga yuboradi.

Har bir route uchun: u chaqiradigan unit'larni, ayni jadvaldagi modelni, yo'l, params, status kodlari, yo'naltirishlar va JSON tuzilishi bir xil bo'lgan controller action'ni, so'ng view'ni ko'chiring. Uni ulang va `app replay` yana 100% bo'lishi, qaytish ulushi esa kamayishi kerak.

## CLI vositalari

CLI front door'i `rails/bin/<name>`: `app wire <repo> <unit> --command <name>` bilan ulangan buyruq Rails'da ishlaydi, qolgan chaqiruvlar asl dasturni exec qiladi.

## Holat

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

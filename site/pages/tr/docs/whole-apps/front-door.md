---
title: "Front door ve wire"
description: "Rails'i orijinalin önüne koy ve route'ları birer birer taşı."
---

# Front door ve wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door`, Rails uygulamasını `rails/` içinde oluşturur, daisyUI ekler ve Rails'in
sahiplenmediği her isteği orijinale (`RAILS_ANYTHING_ORIGINAL_URL`) proxy'leyen küçük bir Rack
middleware'i kurar.

**Fallback oranı**, kaydedilen vakalardan hâlâ orijinalin yanıtladıklarının payıdır. Yalnızca
düşer.

## Bir route'u wire et

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Her method ve path için bir tane (bir prefix için `ANY /admin/*`). Wire edilen her route'un bir
kill switch'i vardır: `RAILS_ANYTHING_UNIT_<NAME>=original` onu orijinale geri gönderir.

Her route için: çağırdığı birimleri, aynı tablodaki model'i, aynı path, parametreler, status
kodları, yönlendirmeler ve JSON yapısına sahip controller action'ını, ardından view'u port et.
Wire et; `app replay` daha düşük bir fallback oranıyla yeniden %100 olmalıdır.

## CLI araçları

Bir CLI'ın front door'u `rails/bin/<name>` dosyasıdır: `app wire <repo> <unit> --command
<name>` ile wire edilen bir komut Rails'te çalışır, diğer tüm çağrılar orijinali exec eder.

## Durum

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

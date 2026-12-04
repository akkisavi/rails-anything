---
title: "Front door و wire"
description: "قرار دادن Rails جلوی نسخهٔ اصلی و انتقال routeها یکی‌یکی."
---

# Front door و wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` اپ Rails را در `rails/` می‌سازد، daisyUI را اضافه می‌کند، و یک middleware کوچک Rack نصب می‌کند
که هر درخواستی را که Rails مالکش نیست به نسخهٔ اصلی proxy می‌کند (`RAILS_ANYTHING_ORIGINAL_URL`).

**نرخ fallback** سهمی از caseهای ضبط‌شده است که هنوز نسخهٔ اصلی پاسخشان را می‌دهد. این نرخ فقط
پایین می‌رود.

## wire کردن یک route

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

برای هر method و path یکی (`ANY /admin/*` برای یک پیشوند). هر route که wire شده یک kill switch دارد:
`RAILS_ANYTHING_UNIT_<NAME>=original` آن را به نسخهٔ اصلی برمی‌گرداند.

برای هر route: unitهایی را که فراخوانی می‌کند پورت کنید، model روی همان جدول، action کنترلر با
همان path، پارامترها، status codeها، redirectها و ساختار JSON، و سپس view. آن را wire کنید، و
`app replay` باید دوباره 100% شود، با نرخ fallback پایین‌تر.

## ابزارهای CLI

front door یک CLI فایل `rails/bin/<name>` است: دستوری که با `app wire <repo> <unit> --command
<name>` wire شده باشد در Rails اجرا می‌شود و هر فراخوانی دیگری نسخهٔ اصلی را exec می‌کند.

## وضعیت

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

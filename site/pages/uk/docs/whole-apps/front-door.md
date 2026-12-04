---
title: "Front door і wire"
description: "Поставте Rails перед оригіналом і переносьте маршрути по одному."
---

# Front door і wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` створює Rails-застосунок у `rails/`, додає daisyUI і встановлює невеликий Rack middleware,
який проксіює до оригіналу (`RAILS_ANYTHING_ORIGINAL_URL`) кожен запит, яким Rails не володіє.

**Частка fallback** — це частка записаних кейсів, на які досі відповідає оригінал. Вона може лише
зменшуватися.

## Підключення маршруту

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Один маршрут на кожну пару метод і шлях (`ANY /admin/*` для префікса). Кожен підключений маршрут має
аварійний вимикач: `RAILS_ANYTHING_UNIT_<NAME>=original` повертає його оригіналу.

Для кожного маршруту: портуйте юніти, які він викликає, модель на тій самій таблиці, дію контролера з
тим самим шляхом, параметрами, кодами статусу, редиректами і формою JSON, а потім представлення.
Підключіть його, і `app replay` знову має бути на 100%, з нижчою часткою fallback.

## CLI-інструменти

Front door для CLI — це `rails/bin/<name>`: команда, підключена через `app wire <repo> <unit> --command
<name>`, виконується в Rails, а будь-який інший виклик передається оригіналу через exec.

## Статус

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

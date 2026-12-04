---
title: "Front door и wire"
description: "Поставьте Rails перед оригиналом и переносите маршруты по одному."
---

# Front door и wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` создаёт Rails-приложение в `rails/`, добавляет daisyUI и устанавливает небольшой Rack middleware,
который проксирует в оригинал (`RAILS_ANYTHING_ORIGINAL_URL`) каждый запрос, которым Rails не владеет.

**Доля fallback** — это доля записанных кейсов, на которые всё ещё отвечает оригинал. Она может
только уменьшаться.

## Подключение маршрута

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Один маршрут на метод и путь (`ANY /admin/*` для префикса). У каждого подключённого маршрута есть
аварийный выключатель: `RAILS_ANYTHING_UNIT_<NAME>=original` возвращает его в оригинал.

Для каждого маршрута: портируйте юниты, которые он вызывает, модель на той же таблице, действие
контроллера с тем же путём, параметрами, кодами статуса, редиректами и структурой JSON, затем
представление. Подключите его, и `app replay` снова должен показывать 100% при более низкой доле fallback.

## CLI-инструменты

Front door для CLI — это `rails/bin/<name>`: команда, подключённая через `app wire <repo> <unit> --command
<name>`, выполняется в Rails, а любой другой вызов передаётся оригиналу через exec.

## Статус

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

---
title: "Front door e wire"
description: "Coloque o Rails na frente do original e migre as rotas uma de cada vez."
---

# Front door e wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

O `front-door` cria a aplicação Rails em `rails/`, adiciona o daisyUI e instala um pequeno middleware
Rack que faz proxy de toda requisição que o Rails ainda não assumiu para o original
(`RAILS_ANYTHING_ORIGINAL_URL`).

A **taxa de fallback** é a fração dos casos gravados que o original ainda responde. Ela só
diminui.

## Conectar uma rota

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Uma por método e caminho (`ANY /admin/*` para um prefixo). Cada rota conectada tem um kill switch:
`RAILS_ANYTHING_UNIT_<NAME>=original` a manda de volta para o original.

Para cada rota: porte as unidades que ela chama, o model da mesma tabela, a action do controller com
o mesmo caminho, params, códigos de status, redirecionamentos e formato de JSON, e depois a view.
Conecte-a, e o `app replay` precisa voltar a 100% com uma taxa de fallback menor.

## Ferramentas de CLI

O front door de uma CLI é `rails/bin/<name>`: um comando conectado com `app wire <repo> <unit> --command
<name>` roda no Rails, e qualquer outra invocação executa o original.

## Status

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

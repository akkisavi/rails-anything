---
title: "Lift e cut-over"
description: "Remova o proxy quando nada mais cair para o original e depois faça o cut-over."
---

# Lift e cut-over

Quando a taxa de fallback é 0 e todas as unidades passam no `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

O que sobra é uma aplicação Rails pura.

## Depois do lift

A aplicação Rails não precisa mais espelhar a estrutura do original. Pode vir em seguida uma rodada de
reestruturação (resources RESTful, concerns, form objects, Turbo Streams onde o original fazia polling),
uma alteração de cada vez, com o replay passando após cada uma.

## Cut-over

Você decide o cut-over. Mantenha `app replay`, `bin/rails test` e `drift` rodando na CI enquanto o
original ainda estiver em desenvolvimento. Para as etapas que só você pode fazer (DNS, secrets, deploy
em produção, aposentar o original), o agente escreve `rails/port/cutover.sh`: um script interativo que
percorre uma etapa de cada vez e oferece o caminho de volta em cada uma.

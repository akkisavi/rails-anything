---
title: "Bridge"
description: "Gere o esqueleto em Ruby de uma função do original."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

As unidades são as funções do original: regras de preço, parsers, validadores, formatadores. O
`bridge` escreve o esqueleto em Ruby em `rails/app/services/<module>.rb` (métodos de módulo, ou uma
classe para service objects sem estado) e a próxima tarefa em `rails/port/TASK.md`.

O `bridge` nunca sobrescreve um método que já existe.

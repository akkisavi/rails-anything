---
title: "Gate"
description: "Pronto significa que o gate passa."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## O que o gate de uma unidade verifica

- a unidade está gravada, e a gravação não foi alterada (um `cases.jsonl` editado falha);
- a gravação está atualizada (o original mudou: grave de novo);
- a sintaxe Ruby é válida e o método está definido;
- não há stubs `NotImplementedError` / `TODO` nem chamadas de debugger;
- os resultados são calculados: respostas gravadas escritas no código falham;
- o port tem no máximo 3x as linhas do original mais 50;
- todo `raise` / `throw` do original é alcançado por um caso gravado (adicione um com
  `record --inputs` quando o gate apontar);
- testes e asserções nunca são menos do que no último gate aprovado;
- o rubocop não reporta nada;
- todos os casos gravados batem.

Cada verificação que falha traz um `fix`: execute-o primeiro.

## Na CI

A GitHub Action incluída executa o `gate` em cada pull request: veja [CI](/pt/docs/reference/ci).

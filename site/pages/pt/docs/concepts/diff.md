---
title: "Diff, known diffs e drift"
description: "Reproduza os casos gravados contra o port em Ruby."
---

# Diff, known diffs e drift

```sh
rails-anything diff <repo> <unit-id>
```

O `diff` reproduz cada caso gravado contra o port em Ruby. O resultado precisa ser **N/N**. Ele agrupa
as divergências e indica onde cada uma começa a diferir. Uma divergência é uma diferença de
comportamento: corrija o port, nunca a gravação.

## Como os valores são comparados

- As famílias de erros são mapeadas entre linguagens: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; `Error` / `RuntimeException` simples -> `RuntimeError`.
- As mensagens só são comparadas com `diff --messages`.
- Os números mantêm o tipo: o `diff` diferencia `1` de `1.0`.

## Travado

Quando três alterações seguidas no port não fazem nenhum caso a mais bater, o `diff` diz que o port
está **stalled** (travado). Pare de editar, mostre as divergências restantes ao usuário e pergunte:
ele pode conhecer a regra que está faltando.

## Known diffs

Um port preserva o comportamento, bugs incluídos. Porte um bug conhecido do jeito que ele é; corrija-o
em uma alteração separada depois que o `gate` passar, registrando cada caso que ela muda em
`rails/port/known-diffs.jsonl` (`{"unit", "args", "actual", "reason"}`) e com o sim do usuário.

## Drift

```sh
rails-anything drift <repo>
```

O original continua mudando? O `drift` executa de novo o original em cada caso de unidade gravado e em
cada caso HTTP/CLI, e lista o que agora responde de forma diferente, além das rotas que nenhum caso
grava. Para cada unidade com drift, execute `record` de novo e depois `diff`: as novas divergências
são o que mudou no upstream.

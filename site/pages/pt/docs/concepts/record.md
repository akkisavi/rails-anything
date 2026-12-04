---
title: "Record"
description: "Grave o que a função original retorna, lança e imprime."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

O `record` executa o original com entradas geradas e fornecidas e salva o que cada chamada retorna,
lança e imprime em `rails/port/cases/*.jsonl`. Esses casos são a especificação que o port precisa
reproduzir.

## Seus testes viram casos

`--from-tests -- <test command>` executa a própria suíte do original com a função instrumentada
(Python, TypeScript, JavaScript), e cada chamada distinta que ela faz vira um caso ao lado dos
gerados (`--no-generate` para usar só esses). O arquivo-fonte é restaurado byte a byte
depois, inclusive após uma falha.

## O relógio

Quando a função lê o relógio (`datetime.now`, `Date.now`, `time.time`, `date.today`), grave
com `--pin-clock`. O original passa a ver 2026-01-01T00:00:00Z, e o `diff` executa o port com
`Time.now`, `Date.today` e `DateTime.now` congelados no mesmo instante.

Números aleatórios não conseguem bater entre linguagens: transforme o valor aleatório em um argumento
(ou injete um gerador).

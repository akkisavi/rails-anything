---
title: "Diff, known diff e drift"
description: "Riesegui i casi registrati sul port Ruby."
---

# Diff, known diff e drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` riesegue ogni caso registrato sul port Ruby. Il risultato deve essere **N/N**. Raggruppa le
differenze e indica dove ciascuna diverge per la prima volta. Una differenza è una differenza di
comportamento: correggi il port, mai la registrazione.

## Come vengono confrontati i valori

- Le famiglie di errori vengono mappate tra i linguaggi: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; `Error` / `RuntimeException` semplici -> `RuntimeError`.
- I messaggi vengono confrontati solo con `diff --messages`.
- I numeri mantengono il loro tipo: `diff` distingue `1` da `1.0`.

## Bloccato

Quando tre modifiche consecutive al port non portano nessun nuovo caso che coincide, `diff` dice che
il port è **stalled** (bloccato). Smetti di modificare, mostra le differenze rimanenti all'utente e
chiedi: potrebbe conoscere la regola che manca.

## Known diff

Un port mantiene il comportamento, bug inclusi. Porta un bug noto così com'è; correggilo in una
modifica separata dopo che `gate` è passato, con ogni caso che cambia in `rails/port/known-diffs.jsonl`
(`{"unit", "args", "actual", "reason"}`) e il sì dell'utente.

## Drift

```sh
rails-anything drift <repo>
```

L'originale continua a cambiare? `drift` riesegue l'originale su ogni caso di unità registrato e su
ogni caso HTTP/CLI, ed elenca cosa ora risponde in modo diverso, più le route che nessun caso
registra. Per ogni unità in drift, esegui di nuovo `record`, poi `diff`: le nuove differenze sono
ciò che è cambiato upstream.

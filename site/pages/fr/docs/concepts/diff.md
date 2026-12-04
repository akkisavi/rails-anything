---
title: "Diff, différences connues et dérive"
description: "Rejouez les cas enregistrés contre le portage Ruby."
---

# Diff, différences connues et dérive

```sh
rails-anything diff <repo> <unit-id>
```

`diff` rejoue chaque cas enregistré contre le portage Ruby. Le résultat doit être **N/N**. Il
regroupe les divergences et indique où chacune diffère pour la première fois. Une divergence est
une différence de comportement : corrigez le portage, jamais l'enregistrement.

## Comment les valeurs sont comparées

- Les familles d'erreurs sont mises en correspondance entre langages : `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError` ; `KeyError` / `NoSuchElementException` -> `KeyError` ;
  `IndexError` / `IndexOutOfBounds` -> `IndexError` ; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError` ; `Error` / `RuntimeException` simples -> `RuntimeError`.
- Les messages ne sont comparés qu'avec `diff --messages`.
- Les nombres conservent leur type : `diff` distingue `1` de `1.0`.

## Bloqué

Quand trois modifications successives du portage n'ajoutent aucun cas correspondant, `diff`
indique que le portage est **bloqué** (stalled). Arrêtez de modifier, montrez les divergences
restantes à l'utilisateur et demandez-lui : il connaît peut-être la règle qui manque.

## Différences connues

Un portage conserve le comportement, bugs compris. Portez un bug connu tel quel ; corrigez-le dans
une modification à part une fois que `gate` passe, en consignant chaque cas qu'il modifie dans
`rails/port/known-diffs.jsonl` (`{"unit", "args", "actual", "reason"}`) et avec l'accord de
l'utilisateur.

## Dérive

```sh
rails-anything drift <repo>
```

L'original continue d'évoluer ? `drift` réexécute l'original sur chaque cas d'unité et chaque cas
HTTP/CLI enregistrés, et liste ce qui répond désormais différemment, ainsi que les routes
qu'aucun cas n'enregistre. Pour chaque unité qui a dérivé, relancez `record`, puis `diff` : les
nouvelles divergences correspondent à ce qui a changé en amont.

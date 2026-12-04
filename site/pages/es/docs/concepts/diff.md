---
title: "Diff, known diffs y drift"
description: "Reproduce los casos grabados contra el port en Ruby."
---

# Diff, known diffs y drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` reproduce cada caso grabado contra el port en Ruby. Tiene que dar **N/N**. Agrupa las
discrepancias e indica dónde empieza a diferir cada una. Una discrepancia es una diferencia de
comportamiento: corrige el port, nunca la grabación.

## Cómo se comparan los valores

- Las familias de errores se mapean entre lenguajes: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; `Error` / `RuntimeException` a secas -> `RuntimeError`.
- Los mensajes solo se comparan con `diff --messages`.
- Los números conservan su tipo: `diff` distingue `1` de `1.0`.

## Estancado

Cuando tres cambios seguidos en el port no consiguen ningún caso más que coincida, `diff` dice que
el port está **estancado** (stalled). Deja de editar, muestra al usuario las discrepancias que
quedan y pregúntale: puede que conozca la regla que falta.

## Known diffs

Un port conserva el comportamiento, bugs incluidos. Porta un bug conocido tal cual; corrígelo en
un cambio aparte después de que `gate` pase, con cada caso que cambie en
`rails/port/known-diffs.jsonl` (`{"unit", "args", "actual", "reason"}`) y el visto bueno del usuario.

## Drift

```sh
rails-anything drift <repo>
```

¿El original sigue cambiando? `drift` vuelve a ejecutar el original sobre cada caso de unidad
grabado y cada caso HTTP/CLI, y lista lo que ahora responde distinto, además de las rutas que
ningún caso graba. Para cada unidad con drift, vuelve a ejecutar `record` y después `diff`: las
nuevas discrepancias son lo que cambió en upstream.

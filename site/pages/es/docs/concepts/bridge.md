---
title: "Bridge"
description: "Genera el esqueleto en Ruby de una función del original."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Las unidades son las funciones del original: reglas de precios, parsers, validadores, formateadores.
`bridge` escribe el esqueleto en Ruby en `rails/app/services/<module>.rb` (métodos de módulo, o una
clase para service objects sin estado) y la siguiente tarea en `rails/port/TASK.md`.

`bridge` nunca sobrescribe un método que ya existe.

---
title: "Rules"
description: "El comportamiento que corregiste, respetado por todas las piezas posteriores."
---

# Rules

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

Cuando corriges cómo se comporta el port, el agente lo añade como regla al momento. Cada pieza
posterior lee las reglas antes de escribir código, así que el mismo error no se comete dos veces.
Las reglas viven en `rails/port/RULES.md`.

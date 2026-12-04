---
title: "Analyze"
description: "Planifica una migración: rutas, plantillas, funciones por oleadas, dependencias y decisiones."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` solo informa. Es un comando normal, así que el informe no consume tokens. Lista:

- los lenguajes y frameworks detectados en el repositorio;
- las rutas, plantillas y funciones, agrupadas en [oleadas](/es/docs/concepts/the-loop#oleadas), con las
  unidades `start_here`;
- cada dependencia con su equivalente en Rails, y `rails: null` donde no lo hay;
- los riesgos de cada unidad, en su `file:line`;
- las decisiones que hay que tomar contigo, cada una con una recomendación.

Una dependencia sin equivalente en Rails nunca se reimplementa a mano en silencio: investígala en
fuentes primarias y márcala.

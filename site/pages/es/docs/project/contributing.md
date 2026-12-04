---
title: "Contribuir"
description: "Cómo contribuir a Rails Anything."
---

# Contribuir

Los issues y las pull requests son bienvenidos en [GitHub](https://github.com/akkisavi/rails-anything).

Antes de abrir una pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Nunca falsees resultados.** Nada de números hardcodeados ni de UI para funcionalidades que no
  existen; marca lo que no está terminado como "planned".
- Cambiar la semántica del gate requiere una spec y una línea en `docs/decisions.md`.
- Añadir un lenguaje requiere un recorder, una entrada en el registro y specs: consulta
  `docs/ADDING_A_LANGUAGE.md` en el repositorio.

---
title: "Lo que no puede detectar"
description: "Qué demuestra pasar el gate y qué no."
---

# Lo que no puede detectar

Pasar significa que el port en Rails coincide con cada caso que se grabó, nada más.

- **El comportamiento no grabado** no se comprueba. Añade casos para cada página, formulario, ruta
  de error y estado con sesión iniciada; `gate` indica las líneas `raise`/`throw` que ningún caso
  alcanza.
- **La aleatoriedad** no puede coincidir entre lenguajes. Convierte el valor aleatorio en un argumento.
- **El tiempo** solo coincide con `--pin-clock`.
- **Las diferencias de plataforma** (códigos errno, reglas de rutas de archivo) pueden aparecer como
  diferencias reales cuando el original y el port se ejecutan en sistemas operativos distintos.
- **Suma de flotantes**: CPython 3.12+ usa suma compensada, que `Array#sum` de Ruby no reproduce
  bit a bit.
- **El HTML** se compara por defecto por su texto visible: los cambios de markup son libres, la
  redacción no.

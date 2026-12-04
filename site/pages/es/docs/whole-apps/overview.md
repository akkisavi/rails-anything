---
title: "Portar una app completa"
description: "De la app original a una app Rails 8 independiente, funcionando en cada paso."
---

# Portar una app completa

El objetivo: una app Rails 8 independiente (Hotwire, Tailwind, daisyUI) que haga lo que hace el
original, conservando el original solo como referencia. La app sigue siendo ejecutable en cada paso:

1. **Preguntar a fondo**: cada decisión de la que depende el port se acuerda contigo y se escribe
   como ADR en `rails/port/DECISIONS.md`.
2. **Grabar** la app completa por HTTP o por la CLI: [Grabar y reproducir](/es/docs/whole-apps/record-replay).
3. **Front door**: Rails gestiona el punto de entrada y hace de proxy de lo que aún no está portado:
   [Front door y wire](/es/docs/whole-apps/front-door).
4. **Portar ruta a ruta**, empezando por la oleada más baja y reproduciendo después de cada una.
5. **Lift** cuando ya nada recurre al original: [Lift y cut-over](/es/docs/whole-apps/lift).

## Las decisiones

- **Forma y alcance**: qué puntos de entrada, todas las funcionalidades o quitar las que no se usan,
  áreas de administración, APIs.
- **Frontend**: reconstruir cada página como ERB + Turbo + Stimulus + daisyUI (por defecto); qué tema.
- **Nivel de equivalencia**: JSON exacto (por defecto); HTML por texto visible (por defecto), solo
  el estado, o exacto.
- **Datos**: primero la misma base de datos y las mismas tablas, o un esquema nuevo con una
  migración de datos.
- **Autenticación y sesiones**: formato del hash de contraseñas, cookies y tokens de API que tienen
  que seguir funcionando.
- **Compatibilidad**: URLs, nombres de campos JSON, códigos de estado, variables de entorno, subidas
  de archivos, webhooks, emails.
- **Trabajo en segundo plano y tiempo real**: Active Job sobre Solid Queue; Action Cable / Turbo Streams.
- **Checkpoints y cut-over**: cuándo parar a esperar tu visto bueno, y el destino del despliegue.

## El mapa

Un port de una app completa dura más que una sesión, así que `rails/port/MAP.md` lo traslada de una
sesión a otra: el objetivo, un índice de los ADR, cada ruta y unidad con su estado (`open`,
`claimed`, `done`), las preguntas abiertas y lo que queda fuera del alcance.
`rails-anything app status <repo> --write` genera `rails/port/PORT_MAP.md` a partir de lo que se mide.

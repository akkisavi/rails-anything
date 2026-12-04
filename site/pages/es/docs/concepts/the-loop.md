---
title: "El bucle"
description: "Cómo avanza una migración: plan, grabación, front door, port, diff, gate, lift."
---

# El bucle

El original sigue siendo la fuente de verdad. Una migración pasa por los mismos pasos para cada
pieza, y `rails-anything go` te dice (a ti o a tu agente) cuál toca después.

1. **Planificar**: `analyze` escribe `rails/port/PLAN.md` con las oleadas y las decisiones. Tú
   tomas las decisiones; se escriben en `rails/port/DECISIONS.md` como ADR.
2. **Grabar**: `app record` captura lo que responde la app completa; `record` captura lo que
   devuelven, lanzan e imprimen funciones concretas.
3. **Front door**: `app front-door` pone Rails delante del original. Cada ruta que Rails todavía
   no gestiona se envía por proxy al original, así que la app sigue funcionando.
4. **Portar**: tu agente porta una ruta o unidad cada vez: `bridge` crea el esqueleto en Ruby y el
   agente escribe el Ruby.
5. **Verificar**: `diff` (unidades) y `app replay` (rutas) comparan el port con la grabación.
6. **Gate**: una pieza está terminada cuando `gate` pasa.
7. **Lift**: cuando ya nada recurre al original, `app lift` elimina el proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Cada ejecución pasa a la siguiente etapa y escribe la siguiente tarea en `rails/port/TASK.md`. La
primera ejecución analiza y se detiene para que tomes tus decisiones; `go` espera hasta que
`DECISIONS.md` tenga al menos un ADR.

## Oleadas

`analyze` ordena el trabajo en oleadas, de la más baja a la más alta, para que los modelos y
servicios de una ruta estén en Ruby antes que su controlador:

| Oleada | Qué se mueve |
|---|---|
| 1 | Modelos |
| 2 | Lógica de negocio |
| 3 | Rutas y controladores |
| 4 | Vistas |
| 5 | Jobs y mailers |
| 6 | Lift |

Las unidades de una misma oleada no dependen unas de otras, así que una oleada se puede portar en
paralelo.

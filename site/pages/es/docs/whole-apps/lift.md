---
title: "Lift y cut-over"
description: "Elimina el proxy cuando ya nada recurre al original y haz el cut-over."
---

# Lift y cut-over

Cuando la tasa de fallback es 0 y todas las unidades pasan `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Lo que queda es una app Rails pura.

## Después del lift

La app Rails ya no tiene que replicar la estructura del original. Puede venir después una pasada de
reestructuración (recursos RESTful, concerns, form objects, Turbo Streams donde el original hacía
polling), un cambio cada vez y con replay pasando después de cada uno.

## Cut-over

El cut-over lo decides tú. Mantén `app replay`, `bin/rails test` y `drift` ejecutándose en CI
mientras el original siga en desarrollo. Para los pasos que solo tú puedes hacer (DNS, secretos,
despliegue a producción, retirar el original), el agente escribe `rails/port/cutover.sh`: un script
interactivo que recorre los pasos de uno en uno y en cada uno ofrece la forma de volver atrás.

---
title: "Gate"
description: "Terminado significa que gate pasa."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Qué comprueba el gate de una unidad

- la unidad está grabada y la grabación no se ha tocado (un `cases.jsonl` editado falla);
- la grabación está al día (si el original cambió, vuelve a grabar);
- la sintaxis de Ruby es válida y el método está definido;
- no hay stubs `NotImplementedError` / `TODO` ni llamadas al depurador;
- los resultados se calculan: las respuestas grabadas escritas en el código fallan;
- el port tiene como mucho 3 veces las líneas del original más 50;
- cada `raise` / `throw` del original lo alcanza algún caso grabado (añade uno con
  `record --inputs` cuando gate lo indique);
- los tests y las aserciones nunca son menos que en el último gate superado;
- rubocop no da avisos;
- todos los casos grabados coinciden.

Cada comprobación fallida incluye un `fix`: ejecútalo primero.

## En CI

La GitHub Action incluida ejecuta `gate` en cada pull request: consulta [CI](/es/docs/reference/ci).

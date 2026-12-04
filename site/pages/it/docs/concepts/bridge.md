---
title: "Bridge"
description: "Genera lo scheletro Ruby per una funzione dell'originale."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Le unità sono le funzioni dell'originale: regole di prezzo, parser, validatori, formatter. `bridge`
scrive lo scheletro Ruby in `rails/app/services/<module>.rb` (metodi di modulo, o una classe per
i service object stateless) e il task successivo in `rails/port/TASK.md`.

`bridge` non sovrascrive mai un metodo che esiste già.

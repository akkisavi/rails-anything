---
title: "Lift e cut-over"
description: "Rimuovi il proxy quando niente ricade più sull'originale, poi fai il cut-over."
---

# Lift e cut-over

Quando il tasso di fallback è 0 e ogni unità passa `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Quello che resta è un'app Rails pura.

## Dopo il lift

L'app Rails non deve più ricalcare la struttura dell'originale. Può seguire un passaggio di
ristrutturazione (risorse RESTful, concern, form object, Turbo Stream dove l'originale faceva
polling), una modifica alla volta con il replay che passa dopo ognuna.

## Cut-over

Il cut-over lo decidi tu. Tieni `app replay`, `bin/rails test` e `drift` in esecuzione in CI
finché l'originale è ancora in sviluppo. Per i passi che puoi fare solo tu (DNS, secret, deploy in
produzione, dismissione dell'originale), l'agente scrive `rails/port/cutover.sh`: uno script
interattivo che ti guida un passo alla volta e a ogni passo offre la via per tornare indietro.

---
title: "Il ciclo"
description: "Come procede una migrazione: piano, record, front door, port, diff, gate, lift."
---

# Il ciclo

L'originale resta la fonte di verità. Una migrazione segue gli stessi passi per ogni pezzo, e
`rails-anything go` dice a te (o al tuo agente) qual è il prossimo.

1. **Piano**: `analyze` scrive `rails/port/PLAN.md` con le ondate e le decisioni. Tu prendi le
   decisioni; vengono scritte in `rails/port/DECISIONS.md` come ADR.
2. **Record**: `app record` cattura cosa risponde l'intera app; `record` cattura cosa restituiscono,
   sollevano e stampano le singole funzioni.
3. **Front door**: `app front-door` mette Rails davanti all'originale. Ogni route che Rails non
   gestisce ancora viene inoltrata all'originale tramite proxy, così l'app continua a girare.
4. **Port**: il tuo agente porta una route o un'unità alla volta: `bridge` crea lo scheletro Ruby,
   l'agente scrive il Ruby.
5. **Verifica**: `diff` (unità) e `app replay` (route) confrontano il port con la registrazione.
6. **Gate**: un pezzo è finito quando `gate` passa.
7. **Lift**: quando niente ricade più sull'originale, `app lift` rimuove il proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Ogni esecuzione passa alla fase successiva e scrive il task successivo in `rails/port/TASK.md`. La
prima esecuzione analizza e si ferma in attesa delle tue decisioni; `go` aspetta finché
`DECISIONS.md` non contiene almeno un ADR.

## Ondate

`analyze` ordina il lavoro in ondate, dalla più bassa, così i model e i service di una route sono
già in Ruby prima del suo controller:

| Ondata | Cosa si sposta |
|---|---|
| 1 | Model |
| 2 | Logica di business |
| 3 | Route e controller |
| 4 | View |
| 5 | Job e mailer |
| 6 | Lift |

Le unità di una stessa ondata non dipendono l'una dall'altra, quindi un'ondata può essere portata
in parallelo.

---
title: "Cosa non può rilevare"
description: "Cosa dimostra il superamento del gate, e cosa no."
---

# Cosa non può rilevare

Passare significa che il port Rails coincide con ogni caso registrato, niente di più.

- Il **comportamento non registrato** non viene controllato. Aggiungi casi per ogni pagina, form,
  percorso di errore e stato di login; `gate` indica le righe `raise`/`throw` che nessun caso raggiunge.
- La **casualità** non può coincidere tra linguaggi diversi. Rendi il valore casuale un argomento.
- Il **tempo** coincide solo con `--pin-clock`.
- Le **differenze di piattaforma** (codici errno, regole sui path) possono emergere come differenze
  reali quando l'originale e il port girano su sistemi operativi diversi.
- **Somma di float**: CPython 3.12+ usa la somma compensata, che `Array#sum` di Ruby non
  riproduce bit per bit.
- L'**HTML** viene confrontato per testo visibile di default: le modifiche al markup sono libere,
  quelle al testo no.

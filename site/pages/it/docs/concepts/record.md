---
title: "Record"
description: "Registra cosa restituisce, solleva e stampa la funzione originale."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` esegue l'originale su input generati e forniti e salva cosa restituisce, solleva e stampa
ogni chiamata in `rails/port/cases/*.jsonl`. Questi casi sono la specifica con cui il port deve
coincidere.

## I tuoi test diventano casi

`--from-tests -- <test command>` esegue la test suite dell'originale con la funzione strumentata
(Python, TypeScript, JavaScript), e ogni chiamata distinta che fa diventa un caso accanto a quelli
generati (`--no-generate` per avere solo questi). Al termine il file sorgente viene ripristinato
byte per byte, anche dopo un crash.

## L'orologio

Quando la funzione legge l'orologio (`datetime.now`, `Date.now`, `time.time`, `date.today`),
registra con `--pin-clock`. L'originale vede allora 2026-01-01T00:00:00Z, e `diff` esegue il port
con `Time.now`, `Date.today` e `DateTime.now` congelati nello stesso istante.

I numeri casuali non possono coincidere tra linguaggi diversi: rendi il valore casuale un argomento
(o inietta un generatore).

---
title: "Gate"
description: "Finito significa che il gate passa."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Cosa controlla il gate di un'unità

- l'unità è registrata e la registrazione non è stata toccata (un `cases.jsonl` modificato fallisce);
- la registrazione è aggiornata (l'originale è cambiato: registra di nuovo);
- la sintassi Ruby è valida e il metodo è definito;
- nessuno stub `NotImplementedError` / `TODO` e nessuna chiamata al debugger;
- i risultati vengono calcolati: le risposte registrate scritte nel codice falliscono;
- il port è al massimo 3 volte le righe dell'originale più 50;
- ogni `raise` / `throw` dell'originale è raggiunto da un caso registrato (aggiungine uno con
  `record --inputs` quando il gate lo indica);
- test e asserzioni non sono mai meno di quelli dell'ultimo gate superato;
- rubocop non segnala nulla;
- ogni caso registrato coincide.

Ogni controllo fallito riporta un `fix`: eseguilo per primo.

## In CI

La GitHub Action inclusa esegue `gate` su ogni pull request: vedi [CI](/it/docs/reference/ci).

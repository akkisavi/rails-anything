---
title: "Analyze"
description: "Pianifica una migrazione: route, template, funzioni a ondate, dipendenze e decisioni."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` si limita a fare un report. È un comando normale, quindi il report non costa token. Elenca:

- linguaggi e framework rilevati dal repository;
- route, template e funzioni, raggruppati in [ondate](/it/docs/concepts/the-loop#ondate), con le
  unità `start_here`;
- ogni dipendenza con il suo equivalente Rails, e `rails: null` dove non ce n'è uno;
- i rischi per ogni unità, con il loro `file:line`;
- le decisioni da prendere insieme a te, ognuna con una raccomandazione.

Una dipendenza senza equivalente Rails non viene mai riscritta a mano in silenzio: va studiata
sulle fonti primarie e segnalata.

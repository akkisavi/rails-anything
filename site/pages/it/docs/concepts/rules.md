---
title: "Regole"
description: "Il comportamento che hai corretto, rispettato da ogni pezzo successivo."
---

# Regole

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

Quando correggi il comportamento del port, l'agente lo aggiunge subito come regola. Ogni pezzo
successivo legge le regole prima di scrivere codice, così lo stesso errore non si ripete. Le regole
stanno in `rails/port/RULES.md`.

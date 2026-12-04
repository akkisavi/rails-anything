---
title: "Règles"
description: "Les comportements que vous avez corrigés, respectés par chaque morceau suivant."
---

# Règles

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

Quand vous corrigez le comportement du portage, l'agent l'ajoute immédiatement comme règle. Chaque
morceau suivant lit les règles avant d'écrire du code, pour que la même erreur ne soit pas commise
deux fois. Les règles se trouvent dans `rails/port/RULES.md`.

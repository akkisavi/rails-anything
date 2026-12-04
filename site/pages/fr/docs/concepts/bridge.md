---
title: "Bridge"
description: "Générez le squelette Ruby d'une fonction de l'original."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Les unités sont les fonctions de l'original : règles de tarification, parseurs, validateurs,
formateurs. `bridge` écrit le squelette Ruby dans `rails/app/services/<module>.rb` (méthodes de
module, ou une classe pour les service objects sans état) et la tâche suivante dans
`rails/port/TASK.md`.

`bridge` n'écrase jamais une méthode qui existe déjà.

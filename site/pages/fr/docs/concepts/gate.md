---
title: "Gate"
description: "Terminé signifie que le gate passe."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Ce que vérifie le gate d'une unité

- l'unité est enregistrée, et l'enregistrement n'a pas été touché (un `cases.jsonl` modifié échoue) ;
- l'enregistrement est à jour (si l'original a changé, enregistrez à nouveau) ;
- la syntaxe Ruby est valide et la méthode est définie ;
- aucun stub `NotImplementedError` / `TODO` et aucun appel au debugger ;
- les résultats sont calculés : des réponses enregistrées écrites dans le code échouent ;
- le portage fait au plus 3 fois le nombre de lignes de l'original plus 50 ;
- chaque `raise` / `throw` de l'original est atteint par un cas enregistré (ajoutez-en un avec
  `record --inputs` quand le gate le signale) ;
- les tests et les assertions ne sont jamais moins nombreux qu'au dernier gate réussi ;
- rubocop ne signale rien ;
- chaque cas enregistré correspond.

Chaque vérification en échec est accompagnée d'un `fix` : exécutez-le d'abord.

## En CI

La GitHub Action fournie exécute `gate` sur chaque pull request : voir [CI](/fr/docs/reference/ci).

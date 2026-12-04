---
title: "Contribuer"
description: "Comment contribuer à Rails Anything."
---

# Contribuer

Les issues et les pull requests sont les bienvenues sur [GitHub](https://github.com/akkisavi/rails-anything).

Avant d'ouvrir une pull request :

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Ne truquez jamais les résultats.** Pas de chiffres codés en dur ni d'UI pour des
  fonctionnalités qui n'existent pas ; marquez ce qui n'est pas terminé comme « planned ».
- Modifier la sémantique du gate nécessite une spec et une ligne dans `docs/decisions.md`.
- Ajouter un langage nécessite un recorder, une entrée dans le registre et des specs : voir
  `docs/ADDING_A_LANGUAGE.md` dans le dépôt.

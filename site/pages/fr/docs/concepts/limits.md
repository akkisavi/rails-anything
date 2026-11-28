---
title: "Ce qu'il ne peut pas détecter"
description: "Ce que prouve le passage du gate, et ce qu'il ne prouve pas."
---

# Ce qu'il ne peut pas détecter

Passer le gate signifie que le portage Rails correspond à chaque cas enregistré, rien de plus.

- **Le comportement non enregistré** n'est pas vérifié. Ajoutez des cas pour chaque page,
  formulaire, chemin d'erreur et état connecté ; `gate` signale les lignes `raise`/`throw`
  qu'aucun cas n'atteint.
- **L'aléatoire** ne peut pas correspondre d'un langage à l'autre. Faites de la valeur aléatoire
  un argument.
- **Le temps** ne correspond qu'avec `--pin-clock`.
- **Les différences de plateforme** (codes errno, règles de chemins) peuvent apparaître comme de
  vraies différences quand l'original et le portage tournent sur des systèmes d'exploitation
  différents.
- **La somme de flottants** : CPython 3.12+ utilise une sommation compensée, que `Array#sum` de
  Ruby ne reproduit pas bit pour bit.
- **Le HTML** est comparé par défaut sur le texte visible : les changements de balisage sont
  libres, la formulation ne l'est pas.

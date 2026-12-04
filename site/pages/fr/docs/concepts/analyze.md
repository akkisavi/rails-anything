---
title: "Analyze"
description: "Planifiez une migration : routes, templates, fonctions par vagues, dépendances et décisions."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` se contente de produire un rapport. C'est une simple commande, donc le rapport ne coûte
aucun token. Il liste :

- les langages et frameworks détectés dans le dépôt ;
- les routes, templates et fonctions, regroupés en [vagues](/fr/docs/concepts/the-loop#vagues), avec les
  unités `start_here` ;
- chaque dépendance avec son équivalent Rails, et `rails: null` quand il n'y en a pas ;
- les risques par unité, avec leur `file:line` ;
- les décisions à trancher avec vous, chacune avec une recommandation.

Une dépendance sans équivalent Rails n'est jamais réécrite à la main en silence : étudiez-la à
partir des sources primaires et signalez-la.

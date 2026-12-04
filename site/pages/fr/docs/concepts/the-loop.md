---
title: "La boucle"
description: "Comment avance une migration : plan, enregistrement, front door, portage, diff, gate, lift."
---

# La boucle

L'original reste la source de vérité. Une migration passe par les mêmes étapes pour chaque
morceau, et `rails-anything go` vous indique (à vous ou à votre agent) laquelle vient ensuite.

1. **Planifier** : `analyze` écrit `rails/port/PLAN.md` avec les vagues et les décisions. Vous
   tranchez les décisions ; elles sont consignées dans `rails/port/DECISIONS.md` sous forme d'ADR.
2. **Enregistrer** : `app record` capture ce que répond l'application entière ; `record` capture ce
   que des fonctions isolées renvoient, lèvent et affichent.
3. **Front door** : `app front-door` place Rails devant l'original. Chaque route que Rails ne gère
   pas encore est redirigée en proxy vers l'original, si bien que l'application continue de tourner.
4. **Porter** : votre agent porte une route ou une unité à la fois : `bridge` crée le squelette
   Ruby, l'agent écrit le Ruby.
5. **Vérifier** : `diff` (unités) et `app replay` (routes) comparent le portage à l'enregistrement.
6. **Gate** : un morceau est terminé quand `gate` passe.
7. **Lift** : quand plus rien ne se replie sur l'original, `app lift` retire le proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Chaque exécution passe à l'étape suivante et écrit la tâche suivante dans `rails/port/TASK.md`. La
première exécution lance l'analyse et s'arrête pour attendre vos décisions ; `go` attend que
`DECISIONS.md` contienne au moins un ADR.

## Vagues

`analyze` ordonne le travail en vagues, de la plus basse à la plus haute, pour que les modèles et
services d'une route soient en Ruby avant son contrôleur :

| Vague | Ce qui est porté |
|---|---|
| 1 | Modèles |
| 2 | Logique métier |
| 3 | Routes et contrôleurs |
| 4 | Vues |
| 5 | Jobs et mailers |
| 6 | Lift |

Les unités d'une même vague ne dépendent pas les unes des autres, donc une vague peut être portée
en parallèle.

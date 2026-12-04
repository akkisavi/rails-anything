---
title: "Front door et wire"
description: "Placez Rails devant l'original et migrez les routes une par une."
---

# Front door et wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` crée l'application Rails dans `rails/`, ajoute daisyUI et installe un petit middleware
Rack qui redirige en proxy vers l'original (`RAILS_ANYTHING_ORIGINAL_URL`) chaque requête que Rails
ne gère pas.

Le **taux de repli** (fallback rate) est la part des cas enregistrés auxquels l'original répond
encore. Il ne fait que baisser.

## Brancher une route

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Une par méthode et par chemin (`ANY /admin/*` pour un préfixe). Chaque route branchée dispose d'un
interrupteur d'arrêt : `RAILS_ANYTHING_UNIT_<NAME>=original` la renvoie vers l'original.

Pour chaque route : portez les unités qu'elle appelle, le modèle sur la même table, l'action de
contrôleur avec le même chemin, les mêmes paramètres, codes de statut, redirections et forme du
JSON, puis la vue. Branchez-la, et `app replay` doit de nouveau être à 100 % avec un taux de repli
plus bas.

## Outils CLI

Le front door d'une CLI est `rails/bin/<name>` : une commande branchée avec `app wire <repo> <unit> --command
<name>` s'exécute dans Rails, toute autre invocation exécute l'original.

## Statut

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

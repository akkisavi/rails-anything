---
title: "Lift et bascule"
description: "Retirez le proxy dès que plus rien ne se replie sur l'original, puis basculez."
---

# Lift et bascule

Quand le taux de repli est à 0 et que chaque unité passe `gate` :

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Il reste une application Rails pure.

## Après le lift

L'application Rails n'a plus besoin de reproduire la structure de l'original. Une passe de
restructuration (ressources RESTful, concerns, form objects, Turbo Streams là où l'original faisait
du polling) peut suivre, une modification à la fois, avec un rejeu qui passe après chacune.

## Bascule

C'est vous qui décidez de la bascule. Gardez `app replay`, `bin/rails test` et `drift` en CI tant
que l'original est encore développé. Pour les étapes que vous seul pouvez faire (DNS, secrets,
déploiement en production, mise hors service de l'original), l'agent écrit
`rails/port/cutover.sh` : un script interactif qui vous guide une étape à la fois et propose un
retour en arrière à chaque étape.

---
title: "Qu'est-ce que Rails Anything"
description: "Migrez une application vers Ruby on Rails un morceau à la fois, en la comparant à l'originale à chaque étape."
---

# Qu'est-ce que Rails Anything

Rails Anything migre une application écrite en TypeScript, JavaScript, Python, Go, Java/Spring Boot,
Kotlin, C#, PHP, Rust ou Swift vers **Ruby on Rails 8** avec Hotwire (Turbo + Stimulus), Tailwind CSS
et daisyUI. Il procède un morceau à la fois, et prouve que chaque morceau se comporte comme
l'original.

Votre agent de code écrit le Ruby. Rails Anything lui fournit une vérité de terrain : le
**comportement enregistré** de l'original sert de spécification, pas ses tests ni la lecture que
quelqu'un fait du code.

## Ce qu'il fait, et ce qu'il ne fait pas

Rails Anything ne traduit pas le code. Il fournit ce qu'un agent ne peut pas deviner :

- **un plan** : `analyze` liste les langages, frameworks, routes, templates et fonctions par vagues,
  chaque dépendance avec son équivalent Rails, et les décisions à trancher avec vous ;
- **un enregistrement** : `record` exécute les fonctions de l'original sur des entrées générées et
  fournies, et `app record` sauvegarde ce que répond chaque requête HTTP (ou invocation de la CLI),
  effets de bord compris ;
- **une application qui tourne** : le front door place Rails devant l'original et redirige en proxy
  chaque route que Rails ne gère pas encore, si bien que l'application continue de fonctionner tout
  du long ;
- **un verdict** : `diff` et `app replay` comparent le portage Rails à l'enregistrement, et un
  morceau n'est terminé que lorsque `gate` passe.

## Ce qui compte comme terminé

Le comportement, pas vos tests. Un morceau est terminé quand `gate` passe : chaque cas enregistré
correspond, et les vérifications portant sur les enregistrements modifiés, les stubs, les réponses
enregistrées collées dans le portage, les chemins d'erreur non enregistrés, la baisse du nombre de
tests, rubocop et brakeman passent toutes. Votre propre `bin/rails test` est aussi exécuté.

## Où se trouvent les fichiers

Tout ce qu'il écrit se trouve dans `<repo>/rails/` : l'application Rails, et `rails/port/` avec le
plan, les décisions, le glossaire, les règles, les cas enregistrés et la carte du portage.
L'original n'est jamais modifié.

## Et ensuite

- [Démarrage rapide](/fr/docs/introduction/quick-start)
- [La boucle](/fr/docs/concepts/the-loop)
- [Porter une application complète](/fr/docs/whole-apps/overview)

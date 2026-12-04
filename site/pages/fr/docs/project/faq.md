---
title: "FAQ"
description: "Questions fréquentes sur Rails Anything."
---

# FAQ

## Est-ce qu'il traduit mon code ?

Non. Votre agent de code écrit le Ruby. Rails Anything enregistre le comportement de l'original,
garde l'application en marche derrière un front door Rails, et indique quand chaque morceau
correspond.

## Est-ce qu'il modifie l'original ?

Non. Tout ce qu'il écrit se trouve dans `<repo>/rails/`. `--from-tests` instrumente un fichier
source pendant l'exécution de vos tests et le restaure ensuite octet par octet.

## Est-ce sans risque de le lancer sur mon application ?

L'enregistrement exécute le vrai code de l'original. Travaillez sur une copie, avec une base de
données de test (`--db-reset`). Ne le faites jamais pointer vers des données de production.

## Pourquoi Rails, Hotwire et daisyUI ?

C'est la stack cible par défaut : du HTML rendu côté serveur avec Turbo et Stimulus, stylé avec
Tailwind et daisyUI. Vos ADR peuvent en décider autrement.

## D'où vient l'idée ?

Rails Anything s'inspire de [rust-anything](https://github.com/erkamyaman/rust-anything) d'Erkam
Yaman, qui migre des applications vers Rust de la même manière. Si vous portez du code vers Rust,
utilisez-le.

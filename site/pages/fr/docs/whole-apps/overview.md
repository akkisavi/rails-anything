---
title: "Porter une application complète"
description: "De l'application originale à une application Rails 8 autonome, fonctionnelle à chaque étape."
---

# Porter une application complète

L'objectif : une application Rails 8 autonome (Hotwire, Tailwind, daisyUI) qui fait ce que fait
l'original, l'original n'étant conservé que comme référence. L'application reste exécutable à
chaque étape :

1. **Interroger** : chaque décision dont dépend le portage est tranchée avec vous et consignée sous
   forme d'ADR dans `rails/port/DECISIONS.md`.
2. **Enregistrer** l'application entière via HTTP ou la CLI : [Enregistrement et rejeu](/fr/docs/whole-apps/record-replay).
3. **Front door** : Rails détient le point d'entrée et redirige en proxy ce qui n'est pas encore
   porté : [Front door et wire](/fr/docs/whole-apps/front-door).
4. **Porter route par route**, en commençant par la vague la plus basse, avec un rejeu après chacune.
5. **Lift** quand plus rien ne se replie sur l'original : [Lift et bascule](/fr/docs/whole-apps/lift).

## Les décisions

- **Forme et périmètre** : quels points d'entrée, toutes les fonctionnalités ou abandon de celles
  qui sont mortes, zones d'administration, API.
- **Frontend** : reconstruire chaque page en ERB + Turbo + Stimulus + daisyUI (par défaut) ; quel
  thème.
- **Niveau d'équivalence** : JSON à l'identique (par défaut) ; HTML sur le texte visible (par
  défaut), statut seul, ou à l'identique.
- **Données** : d'abord la même base de données et les mêmes tables, ou un nouveau schéma avec une
  migration des données.
- **Authentification et sessions** : format de hachage des mots de passe, cookies et tokens d'API
  qui doivent continuer de fonctionner.
- **Compatibilité** : URL, noms des champs JSON, codes de statut, variables d'environnement,
  uploads, webhooks, e-mails.
- **Tâches de fond et temps réel** : Active Job sur Solid Queue ; Action Cable / Turbo Streams.
- **Points de contrôle et bascule** : quand s'arrêter pour obtenir votre feu vert, et la cible de
  déploiement.

## La carte

Le portage d'une application complète dure plus d'une session, donc `rails/port/MAP.md` le fait
passer d'une session à l'autre : l'objectif, un index des ADR, chaque route et unité avec son état
(`open`, `claimed`, `done`), les questions ouvertes et ce qui est hors périmètre.
`rails-anything app status <repo> --write` génère `rails/port/PORT_MAP.md` à partir de ce qui est
mesuré.

---
title: "Enregistrement et rejeu"
description: "Enregistrez ce que répond chaque requête HTTP, effets de bord compris, et rejouez-le à travers Rails."
---

# Enregistrement et rejeu

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

La commande de démarrage lit `PORT` ou utilise `{port}` (`--port` s'il est fixe). Les routes GET
sans paramètres sont découvertes à partir du code ; tout le reste vient de `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` par ligne).

Chaque cas sauvegarde le statut, les redirections, le JSON et le texte de la page. **Chaque GET est
exécuté deux fois** : les valeurs qui changent d'une exécution à l'autre deviennent des jokers
`[..]`.

## Effets de bord

Un portage qui oublie de débiter la carte ou d'envoyer le reçu doit échouer :

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` fait pointer le propre paramètre de l'application vers un substitut local
qui enregistre chaque appel : `http`, `smtp`, `smtp_host` et `smtp_port`. `--db-dump` s'exécute
après chaque requête autre que GET, et ses lignes font partie du cas. Le rejeu définit les mêmes
variables pour l'application Rails, qui doit les lire elle aussi.

## Applications CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Listez les invocations dans `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Chacune est
exécutée deux fois dans une copie jetable du dépôt ; le code de sortie, stdout, stderr et les
fichiers qu'elle écrit constituent le cas.

## Rejeu

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Les pages sont comparées sur le texte visible : le balisage est nouveau, mais chaque titre,
libellé, prix et état vide doit toujours être présent. Le JSON doit correspondre à l'identique.

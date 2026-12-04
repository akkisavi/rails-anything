---
title: "CLI"
description: "Toutes les commandes rails-anything."
---

# CLI

| Commande | Ce qu'elle fait |
|---|---|
| `rails-anything go [-- <start command>]` | Fait passer la migration à l'étape suivante et écrit `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Où en est la migration : étape, prochaine action, unités ouvertes (lecture seule ; à lancer en premier dans une nouvelle session) |
| `rails-anything analyze <repo>` | Plan : routes, templates, fonctions par vagues, dépendances, décisions |
| `rails-anything bridge <repo> <unit>` | Squelette Ruby d'une fonction dans `app/services` |
| `rails-anything record <repo> <unit>` | Enregistre la fonction originale sur des cas limites, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Rejoue les cas contre le portage Ruby (doit être N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Terminé signifie que le gate passe |
| `rails-anything rules <repo> [--add "<rule>"]` | Les comportements que vous avez corrigés, respectés par chaque morceau suivant |
| `rails-anything drift <repo>` | L'original a-t-il changé depuis son enregistrement ? |
| `rails-anything app record <repo> --http -- <start command>` | Enregistre l'original entier via HTTP (`--effect-env`, `--db-dump` pour les effets de bord) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Enregistre un outil CLI |
| `rails-anything app front-door <repo>` | Application Rails qui redirige en proxy les routes pas encore portées |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Confie une route à Rails (`--command <name>` pour une CLI) |
| `rails-anything app replay <repo>` | Rejoue chaque cas HTTP à travers Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Taux de repli, routes branchées, unités terminées |
| `rails-anything app lift <repo>` | Retire le proxy dès que plus rien ne se replie sur l'original |
| `rails-anything setup \| doctor \| mcp` | Installation pour les agents, vérification des runtimes, serveur MCP |

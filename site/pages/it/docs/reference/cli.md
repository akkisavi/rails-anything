---
title: "CLI"
description: "Tutti i comandi di rails-anything."
---

# CLI

| Comando | Cosa fa |
|---|---|
| `rails-anything go [-- <start command>]` | Porta la migrazione alla fase successiva e scrive `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Dove si è fermata la migrazione: fase, passo successivo, unità aperte (sola lettura; eseguilo per primo in una nuova sessione) |
| `rails-anything analyze <repo>` | Piano: route, template, funzioni a ondate, dipendenze, decisioni |
| `rails-anything bridge <repo> <unit>` | Scheletro Ruby per una funzione in `app/services` |
| `rails-anything record <repo> <unit>` | Registra la funzione originale su edge case, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Riesegue i casi sul port Ruby (deve essere N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Finito significa che il gate passa |
| `rails-anything rules <repo> [--add "<rule>"]` | Il comportamento che hai corretto, rispettato da ogni pezzo successivo |
| `rails-anything drift <repo>` | L'originale è cambiato da quando è stato registrato? |
| `rails-anything app record <repo> --http -- <start command>` | Registra l'intero originale via HTTP (`--effect-env`, `--db-dump` per gli effetti collaterali) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Registra un tool CLI |
| `rails-anything app front-door <repo>` | App Rails che fa da proxy per le route non ancora portate |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Passa una route a Rails (`--command <name>` per una CLI) |
| `rails-anything app replay <repo>` | Riesegue ogni caso HTTP attraverso Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Tasso di fallback, route collegate, unità finite |
| `rails-anything app lift <repo>` | Rimuove il proxy quando niente ricade più sull'originale |
| `rails-anything setup \| doctor \| mcp` | Installazione per gli agenti, controllo dei runtime, server MCP |

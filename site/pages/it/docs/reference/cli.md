---
title: "CLI"
description: "Tutti i comandi di ruby-anything."
---

# CLI

| Comando | Cosa fa |
|---|---|
| `ruby-anything go [-- <start command>]` | Porta la migrazione alla fase successiva e scrive `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Dove si è fermata la migrazione: fase, passo successivo, unità aperte (sola lettura; eseguilo per primo in una nuova sessione) |
| `ruby-anything analyze <repo>` | Piano: route, template, funzioni a ondate, dipendenze, decisioni |
| `ruby-anything bridge <repo> <unit>` | Scheletro Ruby per una funzione in `app/services` |
| `ruby-anything record <repo> <unit>` | Registra la funzione originale su edge case, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Riesegue i casi sul port Ruby (deve essere N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Finito significa che il gate passa |
| `ruby-anything rules <repo> [--add "<rule>"]` | Il comportamento che hai corretto, rispettato da ogni pezzo successivo |
| `ruby-anything drift <repo>` | L'originale è cambiato da quando è stato registrato? |
| `ruby-anything app record <repo> --http -- <start command>` | Registra l'intero originale via HTTP (`--effect-env`, `--db-dump` per gli effetti collaterali) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Registra un tool CLI |
| `ruby-anything app front-door <repo>` | App Rails che fa da proxy per le route non ancora portate |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Passa una route a Rails (`--command <name>` per una CLI) |
| `ruby-anything app replay <repo>` | Riesegue ogni caso HTTP attraverso Rails (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Tasso di fallback, route collegate, unità finite |
| `ruby-anything app lift <repo>` | Rimuove il proxy quando niente ricade più sull'originale |
| `ruby-anything setup \| doctor \| mcp` | Installazione per gli agenti, controllo dei runtime, server MCP |

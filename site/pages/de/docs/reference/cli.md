---
title: "CLI"
description: "Alle rails-anything-Befehle."
---

# CLI

| Befehl | Was er tut |
|---|---|
| `rails-anything go [-- <start command>]` | Bringt die Migration in die nächste Phase und schreibt `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Wo die Migration steht: Phase, nächster Schritt, offene Units (nur lesend; in einer neuen Sitzung zuerst ausführen) |
| `rails-anything analyze <repo>` | Plan: Routen, Templates, Funktionen in Wellen, Abhängigkeiten, Entscheidungen |
| `rails-anything bridge <repo> <unit>` | Ruby-Gerüst für eine Funktion in `app/services` |
| `rails-anything record <repo> <unit>` | Zeichnet die Originalfunktion auf: Edge Cases, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Spielt die Fälle gegen den Ruby-Port ab (muss N/N sein) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Fertig heißt: gate läuft durch |
| `rails-anything rules <repo> [--add "<rule>"]` | Verhalten, das du korrigiert hast, und das jedes spätere Teilstück beibehält |
| `rails-anything drift <repo>` | Hat sich das Original seit der Aufzeichnung geändert? |
| `rails-anything app record <repo> --http -- <start command>` | Zeichnet das ganze Original über HTTP auf (`--effect-env`, `--db-dump` für Seiteneffekte) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Zeichnet ein CLI-Tool auf |
| `rails-anything app front-door <repo>` | Rails-App, die noch nicht portierte Routen per Proxy weiterleitet |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Übergibt eine Route an Rails (`--command <name>` für eine CLI) |
| `rails-anything app replay <repo>` | Spielt jeden HTTP-Fall über Rails ab (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback-Rate, verdrahtete Routen, fertige Units |
| `rails-anything app lift <repo>` | Entfernt den Proxy, sobald nichts mehr zurückfällt |
| `rails-anything setup \| doctor \| mcp` | Für Agents installieren, Runtimes prüfen, MCP-Server |

---
title: "CLI"
description: "Alle ruby-anything-Befehle."
---

# CLI

| Befehl | Was er tut |
|---|---|
| `ruby-anything go [-- <start command>]` | Bringt die Migration in die nächste Phase und schreibt `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Wo die Migration steht: Phase, nächster Schritt, offene Units (nur lesend; in einer neuen Sitzung zuerst ausführen) |
| `ruby-anything analyze <repo>` | Plan: Routen, Templates, Funktionen in Wellen, Abhängigkeiten, Entscheidungen |
| `ruby-anything bridge <repo> <unit>` | Ruby-Gerüst für eine Funktion in `app/services` |
| `ruby-anything record <repo> <unit>` | Zeichnet die Originalfunktion auf: Edge Cases, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Spielt die Fälle gegen den Ruby-Port ab (muss N/N sein) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Fertig heißt: gate läuft durch |
| `ruby-anything rules <repo> [--add "<rule>"]` | Verhalten, das du korrigiert hast, und das jedes spätere Teilstück beibehält |
| `ruby-anything drift <repo>` | Hat sich das Original seit der Aufzeichnung geändert? |
| `ruby-anything app record <repo> --http -- <start command>` | Zeichnet das ganze Original über HTTP auf (`--effect-env`, `--db-dump` für Seiteneffekte) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Zeichnet ein CLI-Tool auf |
| `ruby-anything app front-door <repo>` | Rails-App, die noch nicht portierte Routen per Proxy weiterleitet |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Übergibt eine Route an Rails (`--command <name>` für eine CLI) |
| `ruby-anything app replay <repo>` | Spielt jeden HTTP-Fall über Rails ab (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback-Rate, verdrahtete Routen, fertige Units |
| `ruby-anything app lift <repo>` | Entfernt den Proxy, sobald nichts mehr zurückfällt |
| `ruby-anything setup \| doctor \| mcp` | Für Agents installieren, Runtimes prüfen, MCP-Server |

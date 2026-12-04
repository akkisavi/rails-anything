---
title: "Gate"
description: "Fertig heißt: gate läuft durch."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Was ein Unit-Gate prüft

- Die Unit ist aufgezeichnet, und die Aufzeichnung ist unverändert (eine bearbeitete
  `cases.jsonl` lässt das Gate scheitern);
- die Aufzeichnung ist aktuell (wenn sich das Original geändert hat: neu aufzeichnen);
- die Ruby-Syntax ist gültig, und die Methode ist definiert;
- keine `NotImplementedError`- / `TODO`-Stubs und keine Debugger-Aufrufe;
- Ergebnisse werden berechnet: Aufgezeichnete Antworten, die direkt im Code stehen, lassen das
  Gate scheitern;
- der Port hat höchstens 3x so viele Zeilen wie das Original plus 50;
- jedes `raise` / `throw` im Original wird von einem aufgezeichneten Fall erreicht (füge einen mit
  `record --inputs` hinzu, wenn das Gate es nennt);
- Tests und Assertions werden nie weniger als beim letzten erfolgreichen Gate;
- rubocop meldet nichts;
- jeder aufgezeichnete Fall stimmt überein.

Jeder fehlgeschlagene Check bringt ein `fix` mit: Führe das zuerst aus.

## In der CI

Die mitgelieferte GitHub Action führt `gate` bei jedem Pull Request aus: siehe
[CI](/de/docs/reference/ci).

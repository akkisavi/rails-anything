---
title: "Bridge"
description: "Erzeuge das Ruby-Gerüst für eine Funktion des Originals."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Units sind die Funktionen des Originals: Preisregeln, Parser, Validatoren, Formatter. `bridge`
schreibt das Ruby-Gerüst nach `rails/app/services/<module>.rb` (Modulmethoden oder eine Klasse für
zustandslose Service-Objekte) und die nächste Aufgabe nach `rails/port/TASK.md`.

`bridge` überschreibt nie eine Methode, die schon existiert.

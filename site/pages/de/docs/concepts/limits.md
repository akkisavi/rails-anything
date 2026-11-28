---
title: "Was es nicht erkennt"
description: "Was ein bestandenes Gate beweist und was nicht."
---

# Was es nicht erkennt

Bestanden heißt: Der Rails-Port stimmt mit jedem aufgezeichneten Fall überein, mehr nicht.

- **Nicht aufgezeichnetes Verhalten** wird nicht geprüft. Füge Fälle für jede Seite, jedes
  Formular, jeden Fehlerpfad und jeden eingeloggten Zustand hinzu; `gate` nennt
  `raise`/`throw`-Zeilen, die kein Fall erreicht.
- **Zufall** kann sprachübergreifend nicht übereinstimmen. Mach den Zufallswert zu einem Argument.
- **Zeit** stimmt nur mit `--pin-clock` überein.
- **Plattformunterschiede** (errno-Codes, Pfadregeln) können als echte Diffs auftauchen, wenn
  Original und Port auf unterschiedlichen Betriebssystemen laufen.
- **Float-Summierung**: CPython 3.12+ nutzt kompensierte Summierung, die Rubys `Array#sum` nicht
  bitgenau nachbildet.
- **HTML** wird standardmäßig anhand des sichtbaren Texts verglichen: Das Markup darfst du frei
  ändern, den Wortlaut nicht.

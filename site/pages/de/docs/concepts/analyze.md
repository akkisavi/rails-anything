---
title: "Analyze"
description: "Plane eine Migration: Routen, Templates, Funktionen in Wellen, Abhängigkeiten und Entscheidungen."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` erstellt nur einen Bericht. Es ist ein normaler Befehl, der Bericht kostet also keine
Tokens. Er listet auf:

- Sprachen und Frameworks, die im Repository erkannt wurden;
- Routen, Templates und Funktionen, gruppiert in [Wellen](/de/docs/concepts/the-loop#wellen), mit den
  `start_here`-Units;
- jede Abhängigkeit mit ihrem Rails-Gegenstück, und `rails: null`, wo es keins gibt;
- Risiken pro Unit, mit ihrer Fundstelle `file:line`;
- die Entscheidungen, die mit dir zu klären sind, jeweils mit einer Empfehlung.

Eine Abhängigkeit ohne Rails-Gegenstück wird nie stillschweigend selbst nachgebaut: Recherchiere
sie anhand von Primärquellen und markiere sie.

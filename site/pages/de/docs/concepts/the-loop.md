---
title: "Der Loop"
description: "Wie eine Migration abläuft: Plan, Record, Front Door, Port, Diff, Gate, Lift."
---

# Der Loop

Das Original bleibt die Source of Truth. Eine Migration durchläuft für jedes Teilstück dieselben
Schritte, und `rails-anything go` sagt dir (oder deinem Agent), welcher als Nächstes dran ist.

1. **Planen**: `analyze` schreibt `rails/port/PLAN.md` mit den Wellen und den Entscheidungen. Du
   triffst die Entscheidungen; sie werden als ADRs in `rails/port/DECISIONS.md` festgehalten.
2. **Aufzeichnen**: `app record` erfasst, was die ganze App antwortet; `record` erfasst, was
   einzelne Funktionen zurückgeben, werfen und ausgeben.
3. **Front Door**: `app front-door` stellt Rails vor das Original. Jede Route, die Rails noch nicht
   übernommen hat, wird per Proxy an das Original weitergeleitet, sodass die App weiterläuft.
4. **Portieren**: Dein Agent portiert eine Route oder Unit nach der anderen: `bridge` erzeugt das
   Ruby-Gerüst, der Agent schreibt den Ruby-Code.
5. **Verifizieren**: `diff` (Units) und `app replay` (Routen) vergleichen den Port mit der
   Aufzeichnung.
6. **Gate**: Ein Teilstück ist fertig, wenn `gate` durchläuft.
7. **Lift**: Wenn nichts mehr auf das Original zurückfällt, entfernt `app lift` den Proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Jeder Lauf geht zur nächsten Phase über und schreibt die nächste Aufgabe nach `rails/port/TASK.md`.
Der erste Lauf analysiert und hält für deine Entscheidungen an; `go` wartet, bis `DECISIONS.md`
mindestens einen ADR enthält.

## Wellen

`analyze` ordnet die Arbeit in Wellen, die niedrigste zuerst, damit die Models und Services einer
Route schon in Ruby vorliegen, bevor ihr Controller drankommt:

| Welle | Was umzieht |
|---|---|
| 1 | Models |
| 2 | Business-Logik |
| 3 | Routen und Controller |
| 4 | Views |
| 5 | Jobs und Mailer |
| 6 | Lift |

Units in derselben Welle hängen nicht voneinander ab, eine Welle lässt sich also parallel
portieren.

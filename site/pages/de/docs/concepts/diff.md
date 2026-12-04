---
title: "Diff, Known Diffs und Drift"
description: "Spiele die aufgezeichneten Fälle gegen den Ruby-Port ab."
---

# Diff, Known Diffs und Drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` spielt jeden aufgezeichneten Fall gegen den Ruby-Port ab. Das Ergebnis muss **N/N** sein.
Es gruppiert die Abweichungen und nennt jeweils die Stelle, an der sie zuerst auftreten. Eine
Abweichung ist ein Unterschied im Verhalten: Korrigiere den Port, nie die Aufzeichnung.

## Wie Werte verglichen werden

- Fehlerfamilien werden sprachübergreifend zugeordnet: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; einfaches `Error` / `RuntimeException` -> `RuntimeError`.
- Fehlermeldungen werden nur mit `diff --messages` verglichen.
- Zahlen behalten ihren Typ: `diff` unterscheidet `1` von `1.0`.

## Festgefahren

Wenn drei Änderungen am Port hintereinander keinen weiteren passenden Fall bringen, meldet `diff`
den Port als **stalled** (festgefahren). Hör auf zu editieren, zeig dem User die verbleibenden
Abweichungen und frag nach: Vielleicht kennt er die Regel, die fehlt.

## Known Diffs

Ein Port bewahrt das Verhalten, Bugs eingeschlossen. Portiere einen bekannten Bug so, wie er ist;
behebe ihn in einer eigenen Änderung, nachdem `gate` durchgelaufen ist, mit jedem Fall, den er
ändert, in `rails/port/known-diffs.jsonl` (`{"unit", "args", "actual", "reason"}`) und mit dem Ja
des Users.

## Drift

```sh
rails-anything drift <repo>
```

Das Original ändert sich weiter? `drift` führt das Original erneut für jeden aufgezeichneten
Unit-Fall und HTTP/CLI-Fall aus und listet auf, was jetzt anders antwortet, dazu Routen, die kein
Fall aufzeichnet. Führe für jede gedriftete Unit erneut `record` und dann `diff` aus: Die neuen
Abweichungen sind das, was sich upstream geändert hat.

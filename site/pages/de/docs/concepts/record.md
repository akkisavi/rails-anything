---
title: "Record"
description: "Zeichne auf, was die Originalfunktion zurückgibt, wirft und ausgibt."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` führt das Original mit generierten und vorgegebenen Eingaben aus und speichert, was jeder
Aufruf zurückgibt, wirft und ausgibt, in `rails/port/cases/*.jsonl`. Diese Fälle sind die Spec,
mit der der Port übereinstimmen muss.

## Deine Tests werden zu Fällen

`--from-tests -- <test command>` führt die eigene Test-Suite des Originals mit instrumentierter
Funktion aus (Python, TypeScript, JavaScript), und jeder unterschiedliche Aufruf, den sie macht,
wird zu einem Fall neben den generierten (`--no-generate` für nur diese). Die Quelldatei wird
danach Byte für Byte wiederhergestellt, auch nach einem Absturz.

## Die Uhr

Wenn die Funktion die Uhr liest (`datetime.now`, `Date.now`, `time.time`, `date.today`), zeichne
mit `--pin-clock` auf. Das Original sieht dann 2026-01-01T00:00:00Z, und `diff` führt den Port mit
`Time.now`, `Date.today` und `DateTime.now` aus, eingefroren auf denselben Zeitpunkt.

Zufallszahlen können sprachübergreifend nicht übereinstimmen: Mach den Zufallswert stattdessen zu
einem Argument (oder injiziere einen Generator).

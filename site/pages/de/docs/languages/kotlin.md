---
title: "Von Kotlin nach Ruby"
description: "Wie Kotlin-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von Kotlin nach Ruby

Recorder: der polyglotte Kotlin-Adapter (kotlinc + der Java-Treiber). Top-Level-Funktionen lassen
sich aufzeichnen. Routen von Ktor und Spring (Kotlin) findet `analyze`; für Spring siehe java.md.

## Konstrukte

- **Null Safety**: `String?` -> kann `nil` sein; `?.` -> `&.`; `?:` -> `||` (wenn false kein
  gültiger Wert ist) oder `.nil? ? d : x`; `!!` -> Fehler ähnlich `NoMethodError` nur dort werfen,
  wo ein aufgezeichneter Fall das zeigt.
- **Fehler**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data Classes** -> `Data.define` (Wertgleichheit, `with` für `copy`).
- **Sealed Classes / `when`** -> ein Pattern Match mit `case ... in` oder `case` auf die Klasse.
- **Collections**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` ist unveränderlich: `freeze`, wenn eine
  Mutation ein Bug wäre.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> Route + `render json:`.

## Fallstricke

- Dieselben numerischen Fallstricke wie bei Java: `Int`-Overflow wrappt, `/` schneidet Richtung
  null ab, `%` übernimmt das Vorzeichen des Dividenden (`remainder`), `roundToInt()` rundet die
  Hälfte aufwärts Richtung +unendlich (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` zählt UTF-16-Units; `substring` wirft `StringIndexOutOfBoundsException`
  (-> `IndexError`), wo Ruby `nil` zurückgibt.
- `toInt()` auf einem String wirft `NumberFormatException` (-> `ArgumentError`, wie `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.

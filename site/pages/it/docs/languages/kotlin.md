---
title: "Da Kotlin a Ruby"
description: "Come i costrutti di Kotlin si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da Kotlin a Ruby

Recorder: l'adapter poliglotta per Kotlin (kotlinc + il driver Java). Le funzioni top-level sono
registrabili. Le route di Ktor e Spring (Kotlin) vengono trovate da `analyze`; per Spring leggi java.md.

## Costrutti

- **Null safety**: `String?` -> può essere `nil`; `?.` -> `&.`; `?:` -> `||` (quando false non è un valore)
  o `.nil? ? d : x`; `!!` -> solleva errori simili a `NoMethodError` solo dove un caso registrato lo mostra.
- **Errori**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data class** -> `Data.define` (uguaglianza per valore, `with` al posto di `copy`).
- **Sealed class / `when`** -> un pattern match `case ... in` o un `case` sulla classe.
- **Collection**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` è immutabile: usa `freeze` se una
  mutazione sarebbe un bug.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## Trappole

- Le stesse trappole numeriche di Java: l'overflow di `Int` fa wrap-around, `/` tronca verso zero,
  `%` prende il segno del dividendo (`remainder`), `roundToInt()` arrotonda la metà verso +infinito
  (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` conta le unità UTF-16; `substring` lancia `StringIndexOutOfBoundsException`
  (-> `IndexError`) dove Ruby restituisce `nil`.
- `toInt()` su una stringa solleva `NumberFormatException` (-> `ArgumentError`, come `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.

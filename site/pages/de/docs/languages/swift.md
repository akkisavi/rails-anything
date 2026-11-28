---
title: "Von Swift nach Ruby"
description: "Wie Swift-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von Swift nach Ruby

Recorder: der polyglotte Swift-Adapter (swiftc + ein generierter Treiber). Freie Funktionen und
statische Methoden lassen sich aufzeichnen. Vapor-Routen werden über app record/replay geprüft.

## Konstrukte

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"` mit einer
  passenden Ruby-Klasse pro Error-Enum, oder `ArgumentError` für einfach ungültige Eingaben.
- **Optionals**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; Force Unwrap `!` -> raise nur dort, wo ein aufgezeichneter Fall das zeigt.
- **Structs/Enums**: Werttypen -> `Data.define`; Enums mit Associated Values -> `Data.define`
  pro Case + `case ... in`; `Codable`-Keys bestimmen die JSON-Namen (`CodingKeys`).
- **Collections**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> Route + Action; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> `head :not_found` mit dem aufgezeichneten Body.

## Fallstricke

- **Integer-Overflow** löst einen Trap aus (Absturz), statt zu wrappen; `&+` wrappt. `/` schneidet
  Richtung null ab (Ruby rundet ab); `%` übernimmt das Vorzeichen des Dividenden (`remainder`).
- **Runden**: `rounded()` rundet die Hälfte weg von null (Rubys `round`); `.toNearestOrEven` ->
  `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Strings**: `count` zählt Graphem-Cluster (ein Emoji mit Hautton zählt 1); Rubys `length` zählt
  Codepoints: Nutze `s.grapheme_clusters.length`. Indizierung nutzt `String.Index`, keine Ints.
- **Dictionary**: Die Reihenfolge ist zufällig: Sortiere, wo die Ausgabe aus einem Dictionary kam.

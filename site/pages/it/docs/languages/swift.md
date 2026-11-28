---
title: "Da Swift a Ruby"
description: "Come i costrutti di Swift si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da Swift a Ruby

Recorder: l'adapter poliglotta per Swift (swiftc + un driver generato). Le funzioni libere e i
metodi statici sono registrabili. Le route di Vapor vengono verificate tramite app record/replay.

## Costrutti

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"` con una classe Ruby
  corrispondente per ogni enum di errore, o `ArgumentError` per input semplicemente non validi.
- **Optional**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; force unwrap `!` -> raise solo dove un caso registrato lo mostra.
- **Struct/enum**: value type -> `Data.define`; enum con valori associati -> un `Data.define`
  per case + `case ... in`; le chiavi di `Codable` decidono i nomi JSON (`CodingKeys`).
- **Collection**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> route + action; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> `head :not_found` con il body registrato.

## Trappole

- L'**overflow degli interi va in trap** (crash) invece di fare wrap-around; `&+` fa wrap-around. `/`
  tronca verso zero (Ruby arrotonda per difetto); `%` prende il segno del dividendo (`remainder`).
- **Arrotondamento**: `rounded()` arrotonda la metà lontano da zero (`round` di Ruby);
  `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Stringhe**: `count` conta i grapheme cluster (un'emoji con il tono della pelle vale 1); `length`
  di Ruby conta i code point: usa `s.grapheme_clusters.length`. L'indicizzazione usa `String.Index`,
  non gli int.
- L'ordine di **Dictionary** è casuale: ordina dove l'output viene da un Dictionary.

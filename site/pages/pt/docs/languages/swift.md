---
title: "De Swift para Ruby"
description: "Como as construções de Swift se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De Swift para Ruby

Recorder: o adapter poliglota de Swift (swiftc + um driver gerado). Funções livres e métodos estáticos
podem ser gravados. As rotas do Vapor são verificadas pelo app record/replay.

## Construções

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"`, com uma classe Ruby
  correspondente para cada enum de erro, ou `ArgumentError` para entrada simplesmente inválida.
- **Optionals**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; force unwrap `!` -> raise só onde um caso gravado o mostrar.
- **Structs/enums**: value types -> `Data.define`; enums com valores associados -> um `Data.define`
  por case + `case ... in`; as chaves de `Codable` decidem os nomes no JSON (`CodingKeys`).
- **Coleções**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> rota + action; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> `head :not_found` com o corpo gravado.

## Armadilhas

- **Overflow de inteiros gera trap** (crash) em vez de dar a volta; `&+` dá a volta. `/` trunca em
  direção a zero (o Ruby arredonda para baixo); `%` segue o sinal do dividendo (`remainder`).
- **Arredondamento**: `rounded()` arredonda metade para longe do zero (o `round` do Ruby);
  `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Strings**: `count` conta grapheme clusters (um emoji com tom de pele conta 1); o `length` do Ruby
  conta code points: use `s.grapheme_clusters.length`. A indexação usa `String.Index`, não ints.
- **Dictionary** tem ordem aleatória: ordene onde a saída vier de um.

---
title: "Swift-тән Ruby-га"
description: "Swift конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# Swift-тән Ruby-га

Recorder: күптелле Swift адаптеры (swiftc + ясалган driver). Ирекле функцияләрне һәм статик методларны яздырып була. Vapor маршрутлары кушымтаны яздыру/кабат уйнау аша тикшерелә.

## Конструкцияләр

- **`throws`**: `throw ValidationError.empty` -> һәр хата enum-ы өчен тиешле Ruby классы белән `raise ValidationError, "empty"`, яки гади дөрес булмаган керем өчен `ArgumentError`.
- **Optional кыйммәтләр**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` -> `.nil? ? d : x`; мәҗбүри ачу `!` -> язылган очрак күрсәткән урында гына хата чыгарыгыз.
- **Struct/enum**: кыйммәт төрләре -> `Data.define`; бәйләнгән кыйммәтле enum -> һәр очракка `Data.define` + `case ... in`; `Codable` ачкычлары JSON исемнәрен билгели (`CodingKeys`).
- **Җыелмалар**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` -> `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> маршрут + action; `req.parameters.get("id")` -> `params[:id]`; `Abort(.notFound)` -> язылган body белән `head :not_found`.

## Игътибар ителәсе үзенчәлекләр

- **Бөтен сан ташуы** әйләнеп чыгу урынына программаны туктата; `&+` әйләнеп чыга. `/` нульгә таба кисә (Ruby аска түгәрәкли); `%` бүленүченең тамгасын ала (`remainder`).
- **Түгәрәкләү**: `rounded()` ярты кыйммәтләрне нульдән еракка түгәрәкли (Ruby `round`); `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Юллар**: `count` графема төркемнәрен саный (тире төсе булган emoji — 1); Ruby `length` код нокталарын саный: `s.grapheme_clusters.length` кулланыгыз. Индекслау бөтен саннар белән түгел, `String.Index` белән башкарыла.
- **Dictionary** тәртибе очраклы: нәтиҗә аннан килсә, сортлагыз.

---
title: "Swiftтен Rubyге"
description: "Swift конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# Swiftтен Rubyге

Жазгыч: көп тилдүү Swift адаптери (swiftc жана түзүлгөн драйвер). Эркин функцияларды жана статикалык методдорду жазууга болот. Vapor маршруттары тиркемени жазуу жана кайра ойнотуу аркылуу текшерилет.

## Конструкциялар

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"`, ар бир ката enum үчүн
  тиешелүү Ruby классы менен, же жөнөкөй жараксыз киргизүү үчүн `ArgumentError`.
- **Опционалдар**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; мажбурлап ачуу `!` -> жазылган учур көрсөткөн жерде гана ката чыгарыңыз.
- **Struct/enum**: маани типтери -> `Data.define`; байланышкан маанилүү enumдар -> ар бир учур үчүн `Data.define`
  + `case ... in`; `Codable` ачкычтары JSON аттарын аныктайт (`CodingKeys`).
- **Коллекциялар**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> маршрут + action; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> жазылган body менен `head :not_found`.

## Тузактар

- **Бүтүн сан ашып кетсе токтойт** (crash), оролбойт; `&+` оройт. `/` нөлдү көздөй кесет
  (Ruby төмөнгө тегеректейт); `%` бөлүнүүчүнүн белгисин алат (`remainder`).
- **Тегеректөө**: `rounded()` жарымды нөлдөн алыстатып тегеректейт (Ruby `round`); `.toNearestOrEven` ->
  `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Саптар**: `count` графема кластерлерин санайт (тери өңү бар эмодзи 1); Ruby `length`
  код чекиттерин санайт: `s.grapheme_clusters.length` колдонуңуз. Индекстөөдө бүтүн сан эмес, `String.Index` колдонулат.
- **Dictionary** ирети кокус: натыйжа андан келсе иреттеңиз.

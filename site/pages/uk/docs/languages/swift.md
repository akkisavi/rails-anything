---
title: "Зі Swift на Ruby"
description: "Як конструкції Swift відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# Зі Swift на Ruby

Рекордер: поліглотний адаптер Swift (swiftc + згенерований драйвер). Вільні функції й статичні
методи можна записувати. Маршрути Vapor перевіряються через app record/replay.

## Конструкції

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"` з відповідним
  класом Ruby для кожного enum помилок, або `ArgumentError` для звичайних некоректних вхідних даних.
- **Optionals**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; примусове розгортання `!` -> raise лише там, де це показує записаний кейс.
- **Структури/enum**: типи-значення -> `Data.define`; enum з асоційованими значеннями -> `Data.define`
  для кожного case + `case ... in`; ключі `Codable` визначають імена в JSON (`CodingKeys`).
- **Колекції**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> маршрут + дія; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> `head :not_found` із записаним тілом.

## Пастки

- **Переповнення цілих** спричиняє trap (аварійне завершення) замість загортання; `&+` загортає.
  `/` відкидає дробову частину в бік нуля (Ruby округлює вниз); `%` бере знак діленого (`remainder`).
- **Округлення**: `rounded()` — половина від нуля (`round` у Ruby); `.toNearestOrEven` ->
  `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Рядки**: `count` рахує кластери графем (емодзі з відтінком шкіри — це 1); `length` у Ruby
  рахує кодові точки: використовуйте `s.grapheme_clusters.length`. Індексація використовує
  `String.Index`, а не цілі числа.
- **Dictionary**: порядок випадковий: сортуйте там, де вивід походив із нього.

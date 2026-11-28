---
title: "Со Swift на Ruby"
description: "Как конструкции Swift переносятся на Ruby и Rails, и ловушки, из-за которых записанные кейсы расходятся."
---

# Со Swift на Ruby

Рекордер: полиглотный адаптер Swift (swiftc + сгенерированный драйвер). Свободные функции и статические
методы можно записывать. Маршруты Vapor проверяются через app record/replay.

## Конструкции

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"` с соответствующим
  классом Ruby для каждого enum ошибок или `ArgumentError` для простого некорректного ввода.
- **Optionals**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` ->
  `.nil? ? d : x`; принудительное разворачивание `!` -> raise только там, где это показывает записанный кейс.
- **Структуры/enum**: типы-значения -> `Data.define`; enum со связанными значениями -> `Data.define`
  на каждый case + `case ... in`; ключи `Codable` определяют имена в JSON (`CodingKeys`).
- **Коллекции**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> маршрут + действие; `req.parameters.get("id")` ->
  `params[:id]`; `Abort(.notFound)` -> `head :not_found` с записанным телом.

## Ловушки

- **Переполнение целых чисел** вызывает аварийную остановку (trap), а не идёт по кругу; `&+` переполняется по кругу.
  `/` отбрасывает дробную часть к нулю (Ruby округляет вниз); `%` берёт знак делимого (`remainder`).
- **Округление**: `rounded()` округляет половину от нуля (`round` в Ruby); `.toNearestOrEven` ->
  `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Строки**: `count` считает графемные кластеры (эмодзи с оттенком кожи — это 1); `length` в Ruby
  считает code points: используйте `s.grapheme_clusters.length`. Индексация использует `String.Index`, а не int.
- Порядок в **Dictionary** случайный: сортируйте там, где вывод получался из него.

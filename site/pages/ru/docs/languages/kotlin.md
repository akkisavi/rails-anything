---
title: "С Kotlin на Ruby"
description: "Как конструкции Kotlin переносятся на Ruby и Rails, и ловушки, из-за которых записанные кейсы расходятся."
---

# С Kotlin на Ruby

Рекордер: полиглотный адаптер Kotlin (kotlinc + драйвер Java). Функции верхнего уровня можно
записывать. Маршруты Ktor и Spring (Kotlin) находит `analyze`; про Spring читайте java.md.

## Конструкции

- **Null safety**: `String?` -> может быть `nil`; `?.` -> `&.`; `?:` -> `||` (когда false не является значением)
  или `.nil? ? d : x`; `!!` -> выбрасывайте ошибки вроде `NoMethodError` только там, где это показывает записанный кейс.
- **Ошибки**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data-классы** -> `Data.define` (равенство по значению, `with` вместо `copy`).
- **Sealed-классы / `when`** -> сопоставление с образцом `case ... in` или `case` по классу.
- **Коллекции**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` неизменяем: используйте `freeze`, если изменение
  было бы багом.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> маршрут + `render json:`.

## Ловушки

- Те же числовые ловушки, что и в Java: переполнение `Int` идёт по кругу, `/` отбрасывает дробную часть к нулю,
  `%` берёт знак делимого (`remainder`), `roundToInt()` округляет половину вверх, к +бесконечности (`2.5 -> 3`,
  `-2.5 -> -2`).
- `String.length` считает единицы UTF-16; `substring` выбрасывает `StringIndexOutOfBoundsException`
  (-> `IndexError`) там, где Ruby возвращает `nil`.
- `toInt()` на строке выбрасывает `NumberFormatException` (-> `ArgumentError`, как `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.

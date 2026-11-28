---
title: "З Kotlin на Ruby"
description: "Як конструкції Kotlin відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# З Kotlin на Ruby

Рекордер: поліглотний адаптер Kotlin (kotlinc + драйвер Java). Функції верхнього рівня можна
записувати. Маршрути Ktor і Spring (Kotlin) знаходить `analyze`; про Spring читайте java.md.

## Конструкції

- **Null safety**: `String?` -> може бути `nil`; `?.` -> `&.`; `?:` -> `||` (коли false не є
  допустимим значенням) або `.nil? ? d : x`; `!!` -> кидайте помилки на кшталт `NoMethodError` лише
  там, де це показує записаний кейс.
- **Помилки**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data-класи** -> `Data.define` (рівність за значенням, `with` замість `copy`).
- **Sealed-класи / `when`** -> зіставлення зі зразком `case ... in` або `case` за класом.
- **Колекції**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` незмінний: `freeze`, якщо мутація була б
  багом.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> маршрут + `render json:`.

## Пастки

- Ті самі числові пастки, що й у Java: переповнення `Int` загортається, `/` відкидає дробову частину в
  бік нуля, `%` бере знак діленого (`remainder`), `roundToInt()` округлює половину вгору, до
  +нескінченності (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` рахує одиниці UTF-16; `substring` кидає `StringIndexOutOfBoundsException`
  (-> `IndexError`) там, де Ruby повертає `nil`.
- `toInt()` на рядку кидає `NumberFormatException` (-> `ArgumentError`, як `Integer(s)`);
  `toIntOrNull()` -> `Integer(s, exception: false)`.

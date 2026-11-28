---
title: "Kotlin-нан Ruby-га"
description: "Kotlin конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# Kotlin-нан Ruby-га

Recorder: күптелле Kotlin адаптеры (kotlinc + Java driver). Югары дәрәҗәдәге функцияләрне яздырып була. `analyze` Ktor һәм Spring (Kotlin) маршрутларын таба; Spring өчен java.md укыгыз.

## Конструкцияләр

- **Null иминлеге**: `String?` -> `nil` була ала; `?.` -> `&.`; `?:` -> `||` (false кыйммәт булмаганда) яки `.nil? ? d : x`; `!!` -> язылган очрак күрсәткән урында гына `NoMethodError` кебек хата чыгарыгыз.
- **Хаталар**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` -> `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data класслары** -> `Data.define` (кыйммәт буенча тигезлек, `copy` өчен `with`).
- **Sealed класслар / `when`** -> `case ... in` үрнәккә туры китерү яки класс буенча `case`.
- **Җыелмалар**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`. `listOf` үзгәрми: үзгәртү хата булса `freeze` кулланыгыз.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> маршрут + `render json:`.

## Игътибар ителәсе үзенчәлекләр

- Java белән бер үк санлы үзенчәлекләр: `Int` ташыганда әйләнеп чыга, `/` нульгә таба кисә, `%` бүленүченең тамгасын ала (`remainder`), `roundToInt()` ярты кыйммәтләрне +чиксезлеккә таба түгәрәкли (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` UTF-16 берәмлекләрен саный; `substring` Ruby `nil` кайтарган урында `StringIndexOutOfBoundsException` (-> `IndexError`) чыгара.
- Юлда `toInt()` `NumberFormatException` (-> `ArgumentError`, `Integer(s)` кебек) чыгара; `toIntOrNull()` -> `Integer(s, exception: false)`.

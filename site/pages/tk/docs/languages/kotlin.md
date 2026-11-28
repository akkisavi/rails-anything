---
title: "Kotlin-den Ruby-a"
description: "Kotlin konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# Kotlin-den Ruby-a

Recorder: köp dilli Kotlin adapteri (kotlinc + Java driver). Ýokary derejeli funksiýalary ýazga alyp bolýar. `analyze` Ktor we Spring (Kotlin) route'laryny tapýar; Spring üçin java.md okaň.

## Konstruksiýalar

- **Null howpsuzlygy**: `String?` -> `nil` bolup biler; `?.` -> `&.`; `?:` -> `||` (false baha bolmadyk ýagdaýda) ýa-da `.nil? ? d : x`; `!!` -> diňe ýazylan ýagdaý görkezende `NoMethodError` ýaly ýalňyşlyk çykaryň.
- **Ýalňyşlyklar**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` -> `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data class'lar** -> `Data.define` (baha boýunça deňlik, `copy` üçin `with`).
- **Sealed class / `when`** -> `case ... in` bilen nusga deňeşdirme ýa-da klas boýunça `case`.
- **Kolleksiýalar**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`. `listOf` üýtgemeýär: üýtgetmek ýalňyşlyk bolsa `freeze` ulanyň.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## Näziklikler

- Java bilen şol bir san meseleleri: `Int` daşanda aýlanýar, `/` nola tarap tegeleýär, `%` bölünijiniň alamatyny alýar (`remainder`), `roundToInt()` ýarymy +tükeniksizlik tarapyna tegeleýär (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` UTF-16 birliklerini sanaýar; `substring` Ruby `nil` gaýtarýan ýerde `StringIndexOutOfBoundsException` (-> `IndexError`) çykarýar.
- Setirde `toInt()` `NumberFormatException` çykarýar (-> `ArgumentError`, `Integer(s)` ýaly); `toIntOrNull()` -> `Integer(s, exception: false)`.

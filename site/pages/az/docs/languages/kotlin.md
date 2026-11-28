---
title: "Kotlin-dən Ruby-yə"
description: "Kotlin konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# Kotlin-dən Ruby-yə

Recorder: çoxdilli Kotlin adapteri (kotlinc + Java driver). Üst səviyyəli funksiyalar qeydə alına bilər. `analyze` Ktor və Spring (Kotlin) marşrutlarını tapır; Spring üçün java.md oxuyun.

## Konstruksiyalar

- **Null təhlükəsizliyi**: `String?` -> `nil` ola bilər; `?.` -> `&.`; `?:` -> `||` (false dəyər olmadıqda) və ya `.nil? ? d : x`; `!!` -> yalnız qeydə alınmış halda göründükdə `NoMethodError` kimi xəta atın.
- **Xətalar**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` -> `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data sinifləri** -> `Data.define` (dəyərlərə görə bərabərlik, `copy` üçün `with`).
- **Sealed siniflər / `when`** -> `case ... in` nümunə uyğunluğu və ya sinif üzrə `case`.
- **Kolleksiyalar**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`. `listOf` dəyişməzdir: dəyişdirmə xəta olardısa `freeze` edin.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> marşrut + `render json:`.

## Diqqət ediləcək məqamlar

- Java ilə eyni ədədi problemlər: `Int` daşdıqda dövr edir, `/` sıfıra doğru kəsir, `%` bölünənin işarəsini alır (`remainder`), `roundToInt()` yarımları +sonsuzluğa doğru yuxarı yuvarlaqlaşdırır (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` UTF-16 vahidlərini sayır; `substring` Ruby-nin `nil` qaytardığı yerdə `StringIndexOutOfBoundsException` (-> `IndexError`) atır.
- Sətirdə `toInt()` `NumberFormatException` (-> `ArgumentError`, `Integer(s)` kimi) atır; `toIntOrNull()` -> `Integer(s, exception: false)`.

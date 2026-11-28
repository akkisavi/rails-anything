---
title: "Kotlin'den Ruby'ye"
description: "Kotlin yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# Kotlin'den Ruby'ye

Recorder: polyglot Kotlin adapter'ı (kotlinc + Java driver'ı). Top-level fonksiyonlar
kaydedilebilir. Ktor ve Spring (Kotlin) route'larını `analyze` bulur; Spring için java.md
dosyasını oku.

## Yapılar

- **Null safety**: `String?` -> `nil` olabilir; `?.` -> `&.`; `?:` -> `||` (false bir değer
  değilse) ya da `.nil? ? d : x`; `!!` -> `NoMethodError` benzeri hataları yalnızca kaydedilen bir
  vaka gösteriyorsa fırlat.
- **Hatalar**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` ->
  `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data class'lar** -> `Data.define` (değer eşitliği, `copy` için `with`).
- **Sealed class'lar / `when`** -> bir `case ... in` pattern match'i ya da class üzerinde `case`.
- **Koleksiyonlar**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. `listOf` immutable'dır: mutation bir bug olacaksa
  `freeze` kullan.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## Tuzaklar

- Java ile aynı sayısal tuzaklar: `Int` taşması başa sarar, `/` sıfıra doğru keser, `%` bölünenin
  işaretini alır (`remainder`), `roundToInt()` yarım değeri yukarı, +sonsuza doğru yuvarlar
  (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` UTF-16 birimlerini sayar; Ruby'nin `nil` döndürdüğü yerde `substring`
  `StringIndexOutOfBoundsException` fırlatır (-> `IndexError`).
- Bir string üzerinde `toInt()`, `NumberFormatException` fırlatır (-> `ArgumentError`,
  `Integer(s)` gibi); `toIntOrNull()` -> `Integer(s, exception: false)`.

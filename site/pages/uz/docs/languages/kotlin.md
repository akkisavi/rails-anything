---
title: "Kotlin'dan Ruby'ga"
description: "Kotlin konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlarda farq keltiradigan nozik jihatlar."
---

# Kotlin'dan Ruby'ga

Recorder: ko'p tilli Kotlin adapteri (kotlinc + Java driver). Yuqori darajadagi funksiyalarni yozib olish mumkin. `analyze` Ktor va Spring (Kotlin) route'larini topadi; Spring uchun java.md'ni o'qing.

## Konstruksiyalar

- **Null xavfsizligi**: `String?` -> `nil` bo'lishi mumkin; `?.` -> `&.`; `?:` -> `||` (false qiymat bo'lmaganda) yoki `.nil? ? d : x`; `!!` -> faqat yozilgan holat ko'rsatgan joyda `NoMethodError`ga o'xshash xato chiqaring.
- **Xatolar**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` -> `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data class'lar** -> `Data.define` (qiymat bo'yicha tenglik, `copy` uchun `with`).
- **Sealed class / `when`** -> `case ... in` bilan namuna moslash yoki klass bo'yicha `case`.
- **To'plamlar**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`. `listOf` o'zgarmas: o'zgartirish xato bo'lsa, `freeze` ishlating.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## Nozik jihatlar

- Java'dagi raqamli muammolar: `Int` toshganda o'raladi, `/` nol tomon yaxlitlaydi, `%` bo'linuvchining ishorasini oladi (`remainder`), `roundToInt()` yarim qiymatni +cheksizlik tomon yaxlitlaydi (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` UTF-16 birliklarini sanaydi; `substring` Ruby `nil` qaytaradigan joyda `StringIndexOutOfBoundsException` (-> `IndexError`) chiqaradi.
- Satrda `toInt()` `NumberFormatException` chiqaradi (-> `ArgumentError`, `Integer(s)` kabi); `toIntOrNull()` -> `Integer(s, exception: false)`.

---
title: "از Kotlin به Ruby"
description: "نگاشت ساختارهای Kotlin به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از Kotlin به Ruby

ضبط‌کننده: آداپتور چندزبانه Kotlin (‏kotlinc و درایور Java). توابع سطح بالا قابل ضبط‌اند.
مسیرهای Ktor و Spring (Kotlin) را `analyze` پیدا می‌کند؛ برای Spring فایل java.md را بخوانید.

## ساختارها

- **ایمنی null**: ‏`String?` -> ممکن است `nil` باشد؛ ‏`?.` -> ‏`&.`؛ ‏`?:` -> ‏`||` (وقتی false مقدار نیست)
  یا `.nil? ? d : x`؛ ‏`!!` -> فقط در موارد ضبط‌شده خطای شبیه `NoMethodError` پرتاب کنید.
- **خطاها**: ‏`require(cond) { msg }` -> ‏`raise ArgumentError, msg unless cond`؛ ‏`check()` ->
  `RuntimeError` ‏(IllegalStateException)؛ ‏`error(msg)` -> ‏`raise msg`.
- **کلاس‌های داده** -> ‏`Data.define` (برابری مقداری، ‏`with` به جای `copy`).
- **کلاس‌های sealed / ‏`when`** -> تطبیق الگو با `case ... in` یا `case` روی کلاس.
- **مجموعه‌ها**: ‏`map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. ‏`listOf` تغییرناپذیر است: اگر تغییر خطا باشد از `freeze`
  استفاده کنید.
- **Ktor**: ‏`get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> مسیر + ‏`render json:`.

## دام‌ها

- دام‌های عددی مانند Java هستند: سرریز `Int` wrap می‌شود، ‏`/` به سمت صفر قطع می‌کند، ‏`%` علامت
  مقسوم را می‌گیرد (`remainder`)، ‏`roundToInt()` نیمه را به سمت مثبت بی‌نهایت گرد می‌کند (`2.5 -> 3`,
  `-2.5 -> -2`).
- `String.length` واحدهای UTF-16 را می‌شمارد؛ ‏`substring` در جایی که Ruby مقدار `nil` می‌دهد،
  `StringIndexOutOfBoundsException` (-> ‏`IndexError`) پرتاب می‌کند.
- `toInt()` روی رشته `NumberFormatException` پرتاب می‌کند (-> ‏`ArgumentError`، مانند `Integer(s)`)؛
  `toIntOrNull()` -> ‏`Integer(s, exception: false)`.

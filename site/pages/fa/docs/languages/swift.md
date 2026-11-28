---
title: "از Swift به Ruby"
description: "نگاشت ساختارهای Swift به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از Swift به Ruby

ضبط‌کننده: آداپتور چندزبانه Swift (‏swiftc و یک درایور تولیدشده). توابع آزاد و متدهای ایستا
قابل ضبط‌اند. مسیرهای Vapor با ضبط و بازپخش برنامه بررسی می‌شوند.

## ساختارها

- **`throws`**: ‏`throw ValidationError.empty` -> ‏`raise ValidationError, "empty"` با یک کلاس
  Ruby متناظر برای هر enum خطا، یا `ArgumentError` برای ورودی نامعتبر ساده.
- **اختیاری‌ها**: ‏`String?` -> ‏`nil`؛ ‏`if let`/`guard let` -> ‏`return ... if x.nil?`؛ ‏`??` ->
  `.nil? ? d : x`؛ بازکردن اجباری `!` -> فقط جایی خطا پرتاب کنید که مورد ضبط‌شده نشان دهد.
- **ساختارها و enumها**: انواع مقداری -> ‏`Data.define`؛ enum با مقادیر همراه -> ‏`Data.define`
  برای هر حالت + ‏`case ... in`؛ کلیدهای `Codable` نام‌های JSON را تعیین می‌کنند (`CodingKeys`).
- **مجموعه‌ها**: ‏`map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: ‏`app.get("x", ":id") { req in ... }` -> مسیر + اکشن؛ ‏`req.parameters.get("id")` ->
  `params[:id]`؛ ‏`Abort(.notFound)` -> ‏`head :not_found` با بدنه ضبط‌شده.

## دام‌ها

- **سرریز عدد صحیح trap ایجاد می‌کند** (crash) و wrap نمی‌شود؛ ‏`&+` wrap می‌کند. ‏`/` به سمت صفر قطع می‌کند
  (Ruby به پایین گرد می‌کند)؛ ‏`%` علامت مقسوم را می‌گیرد (`remainder`).
- **گرد کردن**: ‏`rounded()` نیمه را دور از صفر گرد می‌کند (`round` در Ruby)؛ ‏`.toNearestOrEven` ->
  `round(half: :even)`. ‏`String(format: "%.2f")` -> ‏`format("%.2f")`.
- **رشته‌ها**: ‏`count` خوشه‌های گرافمی را می‌شمارد (یک ایموجی با رنگ پوست برابر ۱ است)؛ ‏`length` در Ruby
  نقاط کد را می‌شمارد: از `s.grapheme_clusters.length` استفاده کنید. نمایه از `String.Index` استفاده می‌کند نه عدد صحیح.
- ترتیب **Dictionary** تصادفی است: خروجی حاصل از آن را مرتب کنید.

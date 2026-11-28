---
title: "از C# و ASP.NET Core به Ruby"
description: "نگاشت ساختارهای C# و ASP.NET Core به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از C# و ASP.NET Core به Ruby

ضبط‌کننده: آداپتور چندزبانه C# (‏`dotnet` و درایور تولیدشده). متدهای ایستا قابل ضبط‌اند.
API حداقلی ASP.NET Core ‏(`app.MapGet`) و controllerهای دارای مسیر مبتنی بر ویژگی را `analyze` پیدا می‌کند.

## از ASP.NET به Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | مسیر و اکشن controller |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (بدنه ضبط‌شده را تطبیق دهید) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| صفحات / viewهای Razor ‏(`.cshtml`) | viewهای ERB ‏(frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| حاشیه‌نویسی داده (`[Required]`, `[StringLength]`) | `validates` |
| Identity | مولد احراز هویت Rails (هش گذرواژه متفاوت است: برای هش مجدد برنامه‌ریزی کنید) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` و اطلاعات محرمانه |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| خروجی camelCase در System.Text.Json | کلیدهای camelCase را حفظ کنید |

## ساختارها

- **خطاها**: ‏`ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`؛ ‏`InvalidOperationException` -> ‏`RuntimeError`؛ ‏`KeyNotFoundException` ->
  `KeyError`؛ ‏`FormatException` ‏(`int.Parse`) -> ‏`ArgumentError`.
- **Nullable** ‏`int?` -> ‏`nil`؛ ‏`??` -> ‏`.nil? ? d : x`؛ ‏`?.` -> ‏`&.`.
- **LINQ** روی مجموعه‌ها -> Enumerable ‏(`Aggregate` -> ‏`reduce`, `GroupBy` -> ‏`group_by`,
  `ToDictionary` -> ‏`to_h`/`index_by`, ‏`First()` در حالت خالی خطا می‌دهد -> ‏`fetch(0)` / پرتاب خطا).
- **Record / ویژگی‌ها** -> ‏`Data.define` / ‏`attr_reader`.
- **`decimal`** -> ‏`BigDecimal`، هرگز Float نباشد.

## دام‌ها

- **گرد کردن**: ‏`Math.Round(2.5) == 2` (پیش‌فرض گرد کردن بانکی است!) -> ‏`round(half: :even)`؛
  `MidpointRounding.AwayFromZero` -> ‏`round`. ‏`ToString("F2")` و قالب درون‌یابی رشته از فرهنگ فعلی استفاده می‌کنند:
  جداکننده اعشار می‌تواند `,` باشد.
- سرریز صحیح wrap می‌شود مگر در `checked`؛ ‏`/` به سمت صفر قطع می‌کند؛ ‏`%` علامت مقسوم را می‌گیرد.
- `string.Length` واحدهای UTF-16 را می‌شمارد. ‏`string.Split(' ')` ورودی خالی را نگه می‌دارد (`split(" ", -1)`
  با regex در Ruby).
- ترتیب پیمایش `Dictionary<K,V>` در عمل ترتیب درج است اما تضمین نشده: اگر مورد ضبط‌شده ترتیب نشان داد،
  مرتب کنید.
- `DateTime` بدون kind زمان محلی است؛ مطابق ضبط سریال کنید.

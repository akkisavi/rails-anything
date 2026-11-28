---
title: "من C# وASP.NET Core إلى Ruby"
description: "كيف تُقابَل بُنى C# وASP.NET Core بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من C# وASP.NET Core إلى Ruby

أداة التسجيل: محوّل C# متعدد اللغات (`dotnet` + driver مولَّد). التوابع الساكنة (static) قابلة للتسجيل.
يعثر `analyze` على ASP.NET Core minimal API (`app.MapGet`) وعلى الـ controllers ذات التوجيه بالسمات (attribute routing).

## من ASP.NET إلى Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | route + إجراء controller |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (طابِق الـ body المسجَّل) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| صفحات / views الخاصة بـ Razor (`.cshtml`) | ERB views (frontend.md) |
| Entity Framework `DbContext`، LINQ | ActiveRecord؛ `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`، `[StringLength]`) | `validates` |
| Identity | مولّد المصادقة في Rails (تجزئات كلمات المرور تختلف: خطّط لإعادة التجزئة) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| مخرجات System.Text.Json بصيغة camelCase | حافظ على المفاتيح بصيغة camelCase |

## البُنى

- **الأخطاء**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`؛ `InvalidOperationException` -> `RuntimeError`؛ `KeyNotFoundException` ->
  `KeyError`؛ `FormatException` (`int.Parse`) -> `ArgumentError`.
- **الأنواع القابلة لـ null**: `int?` -> `nil`؛ `??` -> `.nil? ? d : x`؛ `?.` -> `&.`.
- **LINQ** على المجموعات -> Enumerable (`Aggregate` -> `reduce`، `GroupBy` -> `group_by`،
  `ToDictionary` -> `to_h`/`index_by`، و`First()` يرمي استثناءً عندما تكون المجموعة فارغة -> `fetch(0)` / raise).
- **Records / properties** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`، وليس Float أبدًا.

## الفخاخ

- **التقريب**: `Math.Round(2.5) == 2` (تقريب المصرفيين افتراضيًا!) -> `round(half: :even)`؛
  `MidpointRounding.AwayFromZero` -> `round`. تستخدم `ToString("F2")` وصيغ استيفاء النصوص
  الثقافة (culture) الحالية: قد يكون الفاصل العشري `,`.
- تجاوز الأعداد الصحيحة يلتف (wrap) ما لم يُستخدم `checked`؛ و`/` يقتطع نحو الصفر؛ و`%` يأخذ إشارة المقسوم.
- يعدّ `string.Length` وحدات UTF-16. ويحتفظ `string.Split(' ')` بالمدخلات الفارغة (`split(" ", -1)`
  مع regex في Ruby).
- ترتيب التعداد في `Dictionary<K,V>` هو ترتيب الإدراج عمليًا لكنه غير مضمون: رتّب عندما تُظهر
  حالة مسجَّلة ترتيبًا معينًا.
- `DateTime` بلا kind هو وقت محلي؛ حوّله إلى نص بالطريقة التي يُظهرها التسجيل.

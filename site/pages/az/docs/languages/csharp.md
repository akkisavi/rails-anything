---
title: "C# və ASP.NET Core-dan Ruby-yə"
description: "C# və ASP.NET Core konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# C# və ASP.NET Core-dan Ruby-yə

Recorder: çoxdilli C# adapteri (`dotnet` + yaradılmış driver). Statik metodlar qeydə alına bilər. `analyze` ASP.NET Core minimal API (`app.MapGet`) və atributlarla marşrutlaşdırılmış controller-ləri tapır.

## ASP.NET-dən Rails-ə

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | marşrut + controller action |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (qeydə alınmış gövdəyə uyğunlaşdırın) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor səhifələri / view-ları (`.cshtml`) | ERB view-ları (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails autentifikasiya generatoru (parol heşləri fərqlənir: yenidən heşləmə planlaşdırın) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json camelCase çıxışı | camelCase açarlarını saxlayın |

## Konstruksiyalar

- **Xətalar**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` -> `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` -> `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- Kolleksiyalarda **LINQ** -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`, `ToDictionary` -> `to_h`/`index_by`, `First()` boş olduqda xəta atır -> `fetch(0)` / raise).
- **Record-lar / xüsusiyyətlər** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, heç vaxt Float deyil.

## Diqqət ediləcək məqamlar

- **Yuvarlaqlaşdırma**: `Math.Round(2.5) == 2` (standart olaraq bankir yuvarlaqlaşdırması!) -> `round(half: :even)`; `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` və sətir interpolasiya formatları cari regional ayarı istifadə edir: onluq ayırıcı `,` ola bilər.
- `checked` olmadıqda tam ədəd daşdıqda dövr edir; `/` sıfıra doğru kəsir; `%` bölünənin işarəsini alır.
- `string.Length` UTF-16 vahidlərini sayır. `string.Split(' ')` boş elementləri saxlayır (Ruby-də regex ilə `split(" ", -1)`).
- `Dictionary<K,V>` sıralaması praktikada daxil edilmə sırasıdır, lakin zəmanətli deyil: qeydə alınmış hal sıra göstərdikdə sıralayın.
- Kind göstərilməyən `DateTime` yerli vaxtdır; qeyddə göstərildiyi kimi seriallaşdırın.

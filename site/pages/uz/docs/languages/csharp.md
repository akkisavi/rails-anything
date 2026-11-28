---
title: "C# va ASP.NET Core'dan Ruby'ga"
description: "C# va ASP.NET Core konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlardagi nozik jihatlar."
---

# C# va ASP.NET Core'dan Ruby'ga

Recorder: ko'p tilli C# adapteri (`dotnet` + yaratilgan driver). Static metodlarni yozish mumkin. `analyze` ASP.NET Core minimal API (`app.MapGet`) va atribut bilan yo'naltirilgan controllerlarni topadi.

## ASP.NET'dan Rails'ga

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | route + controller action |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (yozilgan body'ga moslang) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor sahifalari / view'lar (`.cshtml`) | ERB view'lar (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotation'lar (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails autentifikatsiya generatori (parol hash'lari farq qiladi: qayta hash'lashni rejalang) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json camelCase chiqishi | camelCase kalitlarini saqlang |

## Konstruksiyalar

- **Xatolar**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` -> `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` -> `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- To'plamlardagi **LINQ** -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`, `ToDictionary` -> `to_h`/`index_by`, `First()` bo'sh bo'lsa xato -> `fetch(0)` / raise).
- **Record / property** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, hech qachon Float emas.

## Nozik jihatlar

- **Yaxlitlash**: `Math.Round(2.5) == 2` (standart bo'yicha juftga yaxlitlash!) -> `round(half: :even)`; `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` va satr interpolatsiyasi formati joriy culture'dan foydalanadi: o'nlik ajratgich `,` bo'lishi mumkin.
- `checked` bo'lmasa butun son toshishi o'raladi; `/` nol tomon yaxlitlaydi; `%` bo'linuvchi ishorasini oladi.
- `string.Length` UTF-16 birliklarini sanaydi. `string.Split(' ')` bo'sh elementlarni saqlaydi (Ruby'da regex bilan `split(" ", -1)`).
- `Dictionary<K,V>` iteratsiya tartibi amalda kiritish tartibi, ammo kafolatlanmagan: yozilgan holat tartib ko'rsatsa saralang.
- Kind bo'lmagan `DateTime` mahalliy vaqt; yozuv ko'rsatgan usulda serializatsiya qiling.

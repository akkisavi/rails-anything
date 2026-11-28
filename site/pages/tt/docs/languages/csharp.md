---
title: "C# һәм ASP.NET Core-дан Ruby-га"
description: "C# һәм ASP.NET Core конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# C# һәм ASP.NET Core-дан Ruby-га

Recorder: күптелле C# адаптеры (`dotnet` + ясалган driver). Статик методларны яздырып була. `analyze` ASP.NET Core minimal API (`app.MapGet`) һәм атрибутлар белән маршрутлаштырылган controller-ларны таба.

## ASP.NET-тан Rails-ка

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | маршрут + controller action |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (язылган body-га туры китерегез) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor битләре / view-лары (`.cshtml`) | ERB view-лары (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails аутентификация генераторы (пароль хэшлары аерыла: яңадан хэшлауны планлаштырыгыз) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json camelCase чыгышы | camelCase ачкычларын саклагыз |

## Конструкцияләр

- **Хаталар**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` -> `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` -> `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- Җыелмалардагы **LINQ** -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`, `ToDictionary` -> `to_h`/`index_by`, `First()` буш булганда хата чыгара -> `fetch(0)` / raise).
- **Record / үзлекләр** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, беркайчан Float түгел.

## Игътибар ителәсе үзенчәлекләр

- **Түгәрәкләү**: `Math.Round(2.5) == 2` (килешү буенча банкир түгәрәкләве!) -> `round(half: :even)`; `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` һәм юл интерполяциясе форматлары агымдагы мәдәниятне куллана: унарлы аергыч `,` була ала.
- `checked` булмаса, бөтен сан ташыганда әйләнеп чыга; `/` нульгә таба кисә; `%` бүленүченең тамгасын ала.
- `string.Length` UTF-16 берәмлекләрен саный. `string.Split(' ')` буш элементларны саклый (Ruby-да regex белән `split(" ", -1)`).
- `Dictionary<K,V>` итерациясе тәртибе практикада кертү тәртибе, әмма гарантияләнми: язылган очрак тәртип күрсәтсә сортлагыз.
- Kind күрсәтелмәгән `DateTime` — җирле вакыт; язма күрсәткәнчә сериаллаштырыгыз.

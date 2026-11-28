---
title: "C# және ASP.NET Core-дан Ruby-ге"
description: "C# және ASP.NET Core конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# C# және ASP.NET Core-дан Ruby-ге

Recorder: көптілді C# адаптері (`dotnet` + жасалған driver). Статикалық әдістерді жазуға болады. `analyze` ASP.NET Core minimal API (`app.MapGet`) және атрибуттар арқылы бағытталған controller-лерді табады.

## ASP.NET-тен Rails-ке

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | маршрут + controller action |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (жазылған body-ге сәйкестендіріңіз) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor беттері / view-лары (`.cshtml`) | ERB view-лары (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails аутентификация генераторы (құпиясөз хэштері әртүрлі: қайта хэштеуді жоспарлаңыз) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json camelCase шығысы | camelCase кілттерін сақтаңыз |

## Конструкциялар

- **Қателер**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` -> `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` -> `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- Жинақтардағы **LINQ** -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`, `ToDictionary` -> `to_h`/`index_by`, `First()` бос болса қате тастайды -> `fetch(0)` / raise).
- **Record / қасиеттер** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, ешқашан Float емес.

## Назар аударатын тұстар

- **Дөңгелектеу**: `Math.Round(2.5) == 2` (әдепкіде банкирлік дөңгелектеу!) -> `round(half: :even)`; `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` және жол интерполяциясының пішімдері ағымдағы мәдениетті қолданады: ондық бөлгіш `,` болуы мүмкін.
- `checked` болмаса бүтін сан толып кеткенде айналып өтеді; `/` нөлге қарай қысқартады; `%` бөлінгіштің таңбасын алады.
- `string.Length` UTF-16 бірліктерін санайды. `string.Split(' ')` бос элементтерді сақтайды (Ruby-де regex арқылы `split(" ", -1)`).
- `Dictionary<K,V>` итерациясының реті тәжірибеде енгізу реті, бірақ кепілденбеген: жазылған жағдай ретті көрсеткенде сұрыптаңыз.
- Kind көрсетілмеген `DateTime` — жергілікті уақыт; жазбадағыдай сериалдандырыңыз.

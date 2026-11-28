---
title: "C# жана ASP.NET Core'дон Rubyге"
description: "C# жана ASP.NET Core конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# C# жана ASP.NET Core'дон Rubyге

Жазгыч: көп тилдүү C# адаптери (`dotnet` жана түзүлгөн драйвер). Статикалык методдорду жазууга болот.
ASP.NET Core минималдуу API'син (`app.MapGet`) жана атрибут менен маршрутталган controller'лерди `analyze` табат.

## ASP.NET'тен Railsке

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | маршрут + controller action |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (жазылган body'ге дал келтириңиз) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor барактары / view'лери (`.cshtml`) | ERB view'лери (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Маалымат аннотациялары (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails аутентификация генератору (сырсөз хештери айырмаланат: кайра хештөөнү пландаңыз) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json camelCase чыгарылышы | camelCase ачкычтарын сактаңыз |

## Конструкциялар

- **Каталар**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- Коллекциядагы **LINQ** -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` бош болсо ката чыгарат -> `fetch(0)` / raise).
- **Record / касиеттер** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, эч качан Float эмес.

## Тузактар

- **Тегеректөө**: `Math.Round(2.5) == 2` (демейки боюнча банкирдин тегеректөөсү!) -> `round(half: :even)`;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` жана сап интерполяциясынын форматы учурдагы
  маданиятты колдонот: ондук бөлгүч `,` болушу мүмкүн.
- Бүтүн сан ашып кетсе `checked` болбосо оролот; `/` нөлгө карай кесет; `%` бөлүнүүчүнүн белгисин алат.
- `string.Length` UTF-16 бирдиктерин санайт. `string.Split(' ')` бош элементтерди сактайт (`split(" ", -1)`
  Ruby'де regex менен).
- `Dictionary<K,V>` ирети иш жүзүндө киргизүү ирети, бирок кепилденбейт: жазылган учур иретти көрсөтсө,
  иреттеңиз.
- Kind жок `DateTime` жергиликтүү убакыт; жазуу көрсөткөндөй сериализациялаңыз.

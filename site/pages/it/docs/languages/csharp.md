---
title: "Da C# e ASP.NET Core a Ruby"
description: "Come i costrutti di C# e ASP.NET Core si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da C# e ASP.NET Core a Ruby

Recorder: l'adapter poliglotta per C# (`dotnet` + un driver generato). I metodi statici sono
registrabili. Le minimal API di ASP.NET Core (`app.MapGet`) e i controller con attribute routing
vengono trovati da `analyze`.

## Da ASP.NET a Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | route + action del controller |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (fai coincidere il body registrato) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor page / view (`.cshtml`) | View ERB (frontend.md) |
| `DbContext` di Entity Framework, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotation (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Generatore di autenticazione di Rails (gli hash delle password sono diversi: pianifica un re-hash) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| Output camelCase di System.Text.Json | mantieni le chiavi in camelCase |

## Costrutti

- **Errori**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- **LINQ** sulle collection -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` solleva un'eccezione se vuota -> `fetch(0)` / raise).
- **Record / proprietà** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, mai Float.

## Trappole

- **Arrotondamento**: `Math.Round(2.5) == 2` (arrotondamento bancario di default!) -> `round(half: :even)`;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` e i formati dell'interpolazione di
  stringhe usano la cultura corrente: il separatore decimale può essere `,`.
- L'overflow degli interi fa wrap-around se non è `checked`; `/` tronca verso zero; `%` prende il
  segno del dividendo.
- `string.Length` conta le unità UTF-16. `string.Split(' ')` mantiene le voci vuote (`split(" ", -1)`
  con una regex in Ruby).
- L'ordine di enumerazione di `Dictionary<K,V>` in pratica è quello di inserimento, ma non è
  garantito: ordina quando un caso registrato mostra un ordine.
- `DateTime` senza kind è ora locale; serializza come mostra la registrazione.

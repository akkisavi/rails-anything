---
title: "C# we ASP.NET Core-dan Ruby-a"
description: "C# we ASP.NET Core konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# C# we ASP.NET Core-dan Ruby-a

Recorder: köp dilli C# adapteri (`dotnet` + döredilen driver). Static metodlary ýazga alyp bolýar. `analyze` ASP.NET Core minimal API-ni (`app.MapGet`) we atribut bilen ugrukdyrylýan controller'leri tapýar.

## ASP.NET-den Rails-e

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | route + controller action |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (ýazylan body bilen gabat getiriň) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor sahypalary / view'lar (`.cshtml`) | ERB view'lar (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotation'lar (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails autentifikasiýa generatory (parol hash'lary tapawutlanýar: gaýtadan hash etmegi meýilleşdiriň) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json camelCase çykyşy | camelCase açarlaryny saklaň |

## Konstruksiýalar

- **Ýalňyşlyklar**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` -> `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` -> `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- Kolleksiýalardaky **LINQ** -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`, `ToDictionary` -> `to_h`/`index_by`, `First()` boş bolanda ýalňyşlyk -> `fetch(0)` / raise).
- **Record / property** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, hiç haçan Float däl.

## Näziklikler

- **Tegelemek**: `Math.Round(2.5) == 2` (adaty ýagdaýda jübüte tegelemek!) -> `round(half: :even)`; `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` we setir interpolasiýasy formaty häzirki culture ulanýar: onluk bölüjisi `,` bolup biler.
- `checked` bolmasa bütin san daşanda aýlanýar; `/` nola tarap tegeleýär; `%` bölünijiniň alamatyny alýar.
- `string.Length` UTF-16 birliklerini sanaýar. `string.Split(' ')` boş elementleri saklaýar (Ruby-da regex bilen `split(" ", -1)`).
- `Dictionary<K,V>` iterasiýa tertibi iş ýüzünde giriziliş tertibi, ýöne kepillendirilmeýär: ýazylan ýagdaý tertip görkezse tertipläň.
- Kind bolmadyk `DateTime` ýerli wagtdyr; ýazgynyň görkezişi ýaly serializasiýa ediň.

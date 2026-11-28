---
title: "C# dan ASP.NET Core ke Ruby"
description: "Pemetaan konstruksi C# dan ASP.NET Core ke Ruby dan Rails serta jebakan yang menyebabkan kasus rekaman berbeda."
---

# C# dan ASP.NET Core ke Ruby

Perekam: adapter C# poliglot (`dotnet` + driver yang dihasilkan). Metode statis dapat direkam.
API minimal ASP.NET Core (`app.MapGet`) dan controller dengan rute atribut ditemukan oleh `analyze`.

## ASP.NET ke Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | rute + action controller |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (samakan body rekaman) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Halaman / view Razor (`.cshtml`) | view ERB (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Anotasi data (`[Required]`, `[StringLength]`) | `validates` |
| Identity | generator autentikasi Rails (hash kata sandi berbeda: rencanakan re-hash) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + kredensial |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| Output camelCase System.Text.Json | pertahankan kunci camelCase |

## Konstruksi

- **Kesalahan**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- **LINQ** pada koleksi -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` melempar kesalahan jika kosong -> `fetch(0)` / raise).
- **Record / properti** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, jangan Float.

## Jebakan

- **Pembulatan**: `Math.Round(2.5) == 2` (banker's rounding secara default!) -> `round(half: :even)`;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` dan format interpolasi string menggunakan
  budaya saat ini: pemisah desimal bisa berupa `,`.
- Overflow integer melakukan wrap kecuali `checked`; `/` memotong menuju nol; `%` mengambil tanda bilangan yang dibagi.
- `string.Length` menghitung unit UTF-16. `string.Split(' ')` mempertahankan entri kosong (`split(" ", -1)`
  dengan regex di Ruby).
- Urutan enumerasi `Dictionary<K,V>` dalam praktik mengikuti penyisipan tetapi tidak dijamin: urutkan ketika
  kasus rekaman menunjukkan urutan.
- `DateTime` tanpa kind adalah waktu lokal; serialisasi seperti yang ditunjukkan rekaman.

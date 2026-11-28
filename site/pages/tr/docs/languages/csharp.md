---
title: "C# ve ASP.NET Core'dan Ruby'ye"
description: "C# ve ASP.NET Core yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# C# ve ASP.NET Core'dan Ruby'ye

Recorder: polyglot C# adapter'ı (`dotnet` + üretilen bir driver). Static metotlar kaydedilebilir.
ASP.NET Core minimal API (`app.MapGet`) ve attribute routing kullanan controller'ları `analyze`
bulur.

## ASP.NET'ten Rails'e

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | route + controller action'ı |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (kaydedilen body ile eşleştir) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor sayfaları / view'ları (`.cshtml`) | ERB view'ları (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotation'ları (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails authentication generator'ı (parola hash'leri farklıdır: yeniden hash'lemeyi planla) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json camelCase çıktısı | camelCase anahtarları koru |

## Yapılar

- **Hatalar**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- Koleksiyonlar üzerinde **LINQ** -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` boşken hata fırlatır -> `fetch(0)` / raise).
- **Record'lar / property'ler** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, asla Float değil.

## Tuzaklar

- **Yuvarlama**: `Math.Round(2.5) == 2` (varsayılan olarak banker's rounding!) ->
  `round(half: :even)`; `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` ve string
  interpolation formatları geçerli culture'ı kullanır: ondalık ayırıcı `,` olabilir.
- Tam sayı taşması `checked` olmadıkça başa sarar; `/` sıfıra doğru keser; `%` bölünenin işaretini
  alır.
- `string.Length` UTF-16 birimlerini sayar. `string.Split(' ')` boş girdileri tutar (Ruby'de regex
  ile `split(" ", -1)`).
- `Dictionary<K,V>` numaralandırma sırası pratikte ekleme sırasıdır ama garanti edilmez: kaydedilen
  bir vaka bir sıra gösteriyorsa sırala.
- Kind belirtilmemiş `DateTime` yerel saattir; kaydın gösterdiği şekilde serialize et.

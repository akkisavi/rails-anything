---
title: "Von C# und ASP.NET Core nach Ruby"
description: "Wie C#- und ASP.NET-Core-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von C# und ASP.NET Core nach Ruby

Recorder: der polyglotte C#-Adapter (`dotnet` + ein generierter Treiber). Statische Methoden lassen
sich aufzeichnen. Minimal APIs von ASP.NET Core (`app.MapGet`) und Controller mit Attribut-Routing
findet `analyze`.

## Von ASP.NET zu Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | Route + Controller-Action |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (den aufgezeichneten Body nachbilden) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor Pages / Views (`.cshtml`) | ERB-Views (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data Annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails-Authentication-Generator (Passwort-Hashes unterscheiden sich: ein Re-Hashing einplanen) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + Credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| camelCase-Ausgabe von System.Text.Json | camelCase-Keys beibehalten |

## Konstrukte

- **Fehler**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- **LINQ** auf Collections -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` wirft bei leerer Collection -> `fetch(0)` / raise).
- **Records / Properties** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, nie Float.

## Fallstricke

- **Runden**: `Math.Round(2.5) == 2` (standardmäßig Banker's Rounding!) -> `round(half: :even)`;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` und Formate in String-Interpolation
  nutzen die aktuelle Culture: Das Dezimaltrennzeichen kann `,` sein.
- Integer-Overflow wrappt, außer mit `checked`; `/` schneidet Richtung null ab; `%` übernimmt das
  Vorzeichen des Dividenden.
- `string.Length` zählt UTF-16-Units. `string.Split(' ')` behält leere Einträge (in Ruby
  `split(" ", -1)` mit einer Regex).
- Die Aufzählungsreihenfolge von `Dictionary<K,V>` ist in der Praxis die Einfügereihenfolge, aber
  nicht garantiert: Sortiere, wenn ein aufgezeichneter Fall eine Reihenfolge zeigt.
- `DateTime` ohne Kind ist Ortszeit; serialisiere so, wie es die Aufzeichnung zeigt.

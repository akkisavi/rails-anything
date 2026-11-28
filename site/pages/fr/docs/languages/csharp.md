---
title: "De C# et ASP.NET Core vers Ruby"
description: "Comment les constructions C# et ASP.NET Core se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De C# et ASP.NET Core vers Ruby

Recorder : l'adaptateur C# polyglotte (`dotnet` + un driver généré). Les méthodes statiques peuvent
être enregistrées. `analyze` trouve les minimal API ASP.NET Core (`app.MapGet`) et les contrôleurs
routés par attributs.

## D'ASP.NET vers Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | route + action de contrôleur |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (reproduisez le corps enregistré) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Pages / vues Razor (`.cshtml`) | vues ERB (frontend.md) |
| `DbContext` Entity Framework, LINQ | ActiveRecord ; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | générateur d'authentification de Rails (les hashes de mots de passe diffèrent : prévoyez un re-hachage) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| Sortie camelCase de System.Text.Json | conservez les clés en camelCase |

## Constructions

- **Erreurs** : `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError` ; `InvalidOperationException` -> `RuntimeError` ; `KeyNotFoundException` ->
  `KeyError` ; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil` ; `??` -> `.nil? ? d : x` ; `?.` -> `&.`.
- **LINQ** sur des collections -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` lève une exception sur une collection vide ->
  `fetch(0)` / raise).
- **Records / propriétés** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, jamais Float.

## Pièges

- **Arrondi** : `Math.Round(2.5) == 2` (arrondi bancaire par défaut !) -> `round(half: :even)` ;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` et les formats d'interpolation de
  chaînes utilisent la culture courante : le séparateur décimal peut être `,`.
- Le débordement d'entier boucle sauf en contexte `checked` ; `/` tronque vers zéro ; `%` prend le
  signe du dividende.
- `string.Length` compte des unités UTF-16. `string.Split(' ')` conserve les entrées vides
  (`split(" ", -1)` avec une regex en Ruby).
- L'ordre d'énumération de `Dictionary<K,V>` est en pratique l'ordre d'insertion, mais ce n'est pas
  garanti : triez quand un cas enregistré montre un ordre.
- Un `DateTime` sans kind est en heure locale ; sérialisez-le comme le montre l'enregistrement.

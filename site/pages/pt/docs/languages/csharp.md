---
title: "De C# e ASP.NET Core para Ruby"
description: "Como as construções de C# e ASP.NET Core se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De C# e ASP.NET Core para Ruby

Recorder: o adapter poliglota de C# (`dotnet` + um driver gerado). Métodos estáticos podem ser
gravados. A minimal API do ASP.NET Core (`app.MapGet`) e os controllers com roteamento por atributos
são encontrados pelo `analyze`.

## Do ASP.NET para o Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | rota + action do controller |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (reproduza o corpo gravado) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor pages / views (`.cshtml`) | views ERB (frontend.md) |
| `DbContext` do Entity Framework, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | gerador de autenticação do Rails (os hashes de senha diferem: planeje um re-hash) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| Saída camelCase do System.Text.Json | mantenha as chaves em camelCase |

## Construções

- **Erros**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- **LINQ** sobre coleções -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` lança erro quando vazio -> `fetch(0)` / raise).
- **Records / properties** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, nunca Float.

## Armadilhas

- **Arredondamento**: `Math.Round(2.5) == 2` (arredondamento bancário por padrão!) ->
  `round(half: :even)`; `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` e os formatos de
  interpolação de strings usam a cultura atual: o separador decimal pode ser `,`.
- O overflow de inteiros dá a volta, a menos que se use `checked`; `/` trunca em direção a zero; `%`
  segue o sinal do dividendo.
- `string.Length` conta unidades UTF-16. `string.Split(' ')` mantém entradas vazias (`split(" ", -1)`
  com uma regex no Ruby).
- A ordem de enumeração de `Dictionary<K,V>` é, na prática, a ordem de inserção, mas não é garantida:
  ordene quando um caso gravado mostrar uma ordem.
- `DateTime` sem kind é hora local; serialize do jeito que a gravação mostra.

---
title: "De C# y ASP.NET Core a Ruby"
description: "Cómo se traducen las construcciones de C# y ASP.NET Core a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De C# y ASP.NET Core a Ruby

Recorder: el adaptador políglota de C# (`dotnet` + un driver generado). Se pueden grabar los métodos
estáticos. `analyze` encuentra las minimal APIs de ASP.NET Core (`app.MapGet`) y los controladores
con rutas por atributos.

## De ASP.NET a Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | ruta + acción de controlador |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (haz que coincida con el cuerpo grabado) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor pages / vistas (`.cshtml`) | vistas ERB (frontend.md) |
| `DbContext` de Entity Framework, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | generador de autenticación de Rails (los hashes de contraseñas difieren: planifica un re-hash) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| Salida en camelCase de System.Text.Json | conserva las claves en camelCase |

## Construcciones

- **Errores**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- **LINQ** sobre colecciones -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` lanza una excepción si está vacía -> `fetch(0)` / raise).
- **Records / propiedades** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, nunca Float.

## Trampas

- **Redondeo**: `Math.Round(2.5) == 2` (¡redondeo bancario por defecto!) -> `round(half: :even)`;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` y los formatos de la interpolación de
  strings usan la cultura actual: el separador decimal puede ser `,`.
- El desbordamiento de enteros da la vuelta salvo con `checked`; `/` trunca hacia cero; `%` toma el
  signo del dividendo.
- `string.Length` cuenta unidades UTF-16. `string.Split(' ')` conserva las entradas vacías
  (`split(" ", -1)` con una regex en Ruby).
- El orden de enumeración de `Dictionary<K,V>` es en la práctica el de inserción, pero no está
  garantizado: ordena cuando un caso grabado muestre un orden.
- `DateTime` sin kind es hora local; serialízalo como lo muestre la grabación.

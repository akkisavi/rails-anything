---
title: "С C# и ASP.NET Core на Ruby"
description: "Как конструкции C# и ASP.NET Core переносятся на Ruby и Rails, и ловушки, из-за которых записанные кейсы расходятся."
---

# С C# и ASP.NET Core на Ruby

Рекордер: полиглотный адаптер C# (`dotnet` + сгенерированный драйвер). Статические методы можно записывать.
Minimal API ASP.NET Core (`app.MapGet`) и контроллеры с маршрутизацией через атрибуты находит `analyze`.

## С ASP.NET на Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | маршрут + действие контроллера |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (повторите записанное тело) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor pages / представления (`.cshtml`) | Представления ERB (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Data annotations (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Генератор аутентификации Rails (хеши паролей отличаются: запланируйте перехеширование) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| Вывод System.Text.Json в camelCase | сохраняйте ключи в camelCase |

## Конструкции

- **Ошибки**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- **LINQ** для коллекций -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` выбрасывает исключение на пустой коллекции -> `fetch(0)` / raise).
- **Records / свойства** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, никогда не Float.

## Ловушки

- **Округление**: `Math.Round(2.5) == 2` (по умолчанию банковское округление!) -> `round(half: :even)`;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` и форматы интерполяции строк используют
  текущую культуру: десятичным разделителем может быть `,`.
- Переполнение целых чисел идёт по кругу, если нет `checked`; `/` отбрасывает дробную часть к нулю; `%` берёт знак делимого.
- `string.Length` считает единицы UTF-16. `string.Split(' ')` сохраняет пустые элементы (`split(" ", -1)`
  с регулярным выражением в Ruby).
- Порядок перебора `Dictionary<K,V>` на практике совпадает с порядком вставки, но не гарантирован: сортируйте,
  если записанный кейс показывает порядок.
- `DateTime` без kind — это локальное время; сериализуйте так, как показывает запись.

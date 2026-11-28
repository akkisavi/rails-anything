---
title: "З C# і ASP.NET Core на Ruby"
description: "Як конструкції C# і ASP.NET Core відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# З C# і ASP.NET Core на Ruby

Рекордер: поліглотний адаптер C# (`dotnet` + згенерований драйвер). Статичні методи можна записувати.
Minimal API ASP.NET Core (`app.MapGet`) і контролери з атрибутною маршрутизацією знаходить `analyze`.

## З ASP.NET на Rails

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | маршрут + дія контролера |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found` (відтворіть записане тіло) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Сторінки / представлення Razor (`.cshtml`) | ERB-представлення (frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord; `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| Анотації даних (`[Required]`, `[StringLength]`) | `validates` |
| Identity | Генератор автентифікації Rails (хеші паролів відрізняються: сплануйте перехешування) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| Вивід System.Text.Json у camelCase | залиште ключі в camelCase |

## Конструкції

- **Помилки**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`; `InvalidOperationException` -> `RuntimeError`; `KeyNotFoundException` ->
  `KeyError`; `FormatException` (`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`; `??` -> `.nil? ? d : x`; `?.` -> `&.`.
- **LINQ** над колекціями -> Enumerable (`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, `First()` кидає виняток на порожній колекції -> `fetch(0)` / raise).
- **Records / властивості** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`, ніколи не Float.

## Пастки

- **Округлення**: `Math.Round(2.5) == 2` (банківське округлення за замовчуванням!) -> `round(half: :even)`;
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")` і формати в інтерполяції рядків
  використовують поточну культуру: десятковим роздільником може бути `,`.
- Переповнення цілих чисел загортається, якщо не `checked`; `/` відкидає дробову частину в бік нуля;
  `%` бере знак діленого.
- `string.Length` рахує одиниці UTF-16. `string.Split(' ')` зберігає порожні елементи (у Ruby —
  `split(" ", -1)` з регулярним виразом).
- Порядок перебору `Dictionary<K,V>` на практиці збігається з порядком вставлення, але не
  гарантується: сортуйте, коли записаний кейс показує певний порядок.
- `DateTime` без kind — це локальний час; серіалізуйте так, як показує запис.

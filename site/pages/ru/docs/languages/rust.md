---
title: "С Rust на Ruby"
description: "Как конструкции Rust переносятся на Ruby и Rails, и ловушки, из-за которых записанные кейсы расходятся."
---

# С Rust на Ruby

Рекордер: полиглотный адаптер Rust (rustc + сгенерированный драйвер). Публичные функции можно записывать.
Маршруты Axum и Actix находит `analyze`.

## Конструкции

- **`Result<T, E>`**: `Err(e)` — это выброс исключения. Сопоставьте варианты enum ошибок с классами ошибок Ruby
  (`class ParseError < StandardError`) или с `ArgumentError` для некорректного ввода. `panic!`/`unwrap` на
  `None` -> raise только там, где это показывает записанный кейс.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (или явная проверка на nil, когда false — допустимое значение);
  `map`/`and_then` -> `&.then`.
- **Структуры + impl** -> `Data.define` или классы; трейты -> модули (утиная типизация); enum с данными
  -> `Data.define` на каждый вариант + `case ... in`.
- **Итераторы**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` с `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; экстракторы (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` определяют ключи JSON.

## Ловушки

- **Целочисленные типы** в release-сборках переполняются по кругу (явно — `wrapping_*`), а в debug вызывают panic:
  запись показывает, что именно. В Ruby переполнения не бывает. `/` отбрасывает дробную часть к нулю (Ruby округляет вниз);
  `%` берёт знак делимого (`remainder`); `rem_euclid` -> `%` для положительных делителей.
- **Округление**: `f64::round` округляет половину от нуля, как Ruby; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` округляет половину к чётному по двоичному значению.
- **Строки**: `len()` считает байты (`bytesize`); `chars().count()` считает code points (`length`).
  Срез по байтовым смещениям вызывает panic, если попадает внутрь символа.
- Порядок перебора **HashMap** случайный: сортируйте там, где вывод получался из него; `BTreeMap` отсортирован.
- **Форматирование float**: `1.0_f64.to_string() == "1"`; в Ruby `1.0.to_s == "1.0"`.

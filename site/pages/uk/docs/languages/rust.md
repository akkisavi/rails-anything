---
title: "З Rust на Ruby"
description: "Як конструкції Rust відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# З Rust на Ruby

Рекордер: поліглотний адаптер Rust (rustc + згенерований драйвер). Публічні функції можна записувати.
Маршрути Axum і Actix знаходить `analyze`.

## Конструкції

- **`Result<T, E>`**: `Err(e)` — це raise. Зіставте варіанти enum помилки з класами помилок Ruby
  (`class ParseError < StandardError`) або з `ArgumentError` для некоректних вхідних даних.
  `panic!`/`unwrap` на `None` -> raise лише там, де це показує записаний кейс.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (або явна перевірка на nil, коли false —
  допустиме значення); `map`/`and_then` -> `&.then`.
- **Структури + impl** -> `Data.define` або класи; трейти -> модулі (качина типізація); enum з
  даними -> `Data.define` для кожного варіанта + `case ... in`.
- **Ітератори**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` з `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; екстрактори (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` визначають ключі JSON.

## Пастки

- **Цілі типи** в release-збірках загортаються (`wrapping_*` явно), а в debug — панікують: запис
  показує, що саме відбувається. Ruby ніколи не переповнюється. `/` відкидає дробову частину в бік нуля
  (Ruby округлює вниз); `%` бере знак діленого (`remainder`); `rem_euclid` -> `%` для додатних дільників.
- **Округлення**: `f64::round` округлює половину від нуля, як Ruby; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` округлює половину до парного на двійковому значенні.
- **Рядки**: `len()` рахує байти (`bytesize`); `chars().count()` рахує кодові точки (`length`).
  Зріз за байтовими зміщеннями панікує, якщо не потрапляє на межу символу.
- **HashMap**: порядок перебору випадковий: сортуйте там, де вивід походив із неї; `BTreeMap`
  відсортований.
- **Форматування float**: `1.0_f64.to_string() == "1"`; у Ruby `1.0.to_s == "1.0"`.

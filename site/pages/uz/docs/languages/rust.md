---
title: "Rust'dan Ruby'ga"
description: "Rust konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlarda farq keltiradigan nozik jihatlar."
---

# Rust'dan Ruby'ga

Recorder: ko'p tilli Rust adapteri (rustc + yaratilgan driver). Public funksiyalarni yozib olish mumkin. `analyze` Axum va Actix route'larini topadi.

## Konstruksiyalar

- **`Result<T, E>`**: `Err(e)` istisno hisoblanadi. Xato enum'ining variantlarini Ruby xato klasslariga (`class ParseError < StandardError`) yoki noto'g'ri kirish uchun `ArgumentError`ga moslang. `None` ustida `panic!`/`unwrap` -> faqat yozilgan holat ko'rsatgan joyda xato chiqaring.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (false qiymat bo'lsa, nil'ni aniq tekshiring); `map`/`and_then` -> `&.then`.
- **Struct + impl** -> `Data.define` yoki klasslar; trait'lar -> modullar (duck typing); ma'lumotli enum'lar -> har bir variant uchun `Data.define` + `case ... in`.
- **Iteratorlar**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`; `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` bilan `Json(x)` -> `render json: x, status: :created`; extractor'lar (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` JSON kalitlarini belgilaydi.

## Nozik jihatlar

- **Butun son turlari** release build'da toshganda o'raladi (`wrapping_*` aniq), debug'da panic qiladi: yozuv qaysiligini ko'rsatadi. Ruby hech qachon toshmaydi. `/` nol tomon yaxlitlaydi (Ruby pastga); `%` bo'linuvchining ishorasini oladi (`remainder`); musbat bo'luvchilar uchun `rem_euclid` -> `%`.
- **Yaxlitlash**: `f64::round` Ruby kabi yarim qiymatni noldan uzoqqa yaxlitlaydi; `round_ties_even` -> `round(half: :even)`. `format!("{:.2}", x)` ikkilik qiymatda yarimni juftga yaxlitlaydi.
- **Satrlar**: `len()` baytlarni (`bytesize`); `chars().count()` kod nuqtalarini (`length`) sanaydi. Bayt offsetlari bo'yicha kesish belgi chegarasi ichida panic qiladi.
- **HashMap** iteratsiya tartibi tasodifiy: natija undan kelganda saralang; `BTreeMap` saralangan.
- **Float formati**: `1.0_f64.to_string() == "1"`; Ruby `1.0.to_s == "1.0"`.

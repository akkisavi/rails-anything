---
title: "Rust-тан Ruby-га"
description: "Rust конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# Rust-тан Ruby-га

Recorder: күптелле Rust адаптеры (rustc + ясалган driver). Public функцияләрне яздырып була. `analyze` Axum һәм Actix маршрутларын таба.

## Конструкцияләр

- **`Result<T, E>`**: `Err(e)` — хата чыгару. Хата enum вариантына Ruby хата классларын (`class ParseError < StandardError`) яки дөрес булмаган керем өчен `ArgumentError` туры китерегез. `None` өстендәге `panic!`/`unwrap` -> язылган очрак күрсәткән урында гына хата чыгарыгыз.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (false кыйммәт булса nil-не ачык тикшерү); `map`/`and_then` -> `&.then`.
- **Struct + impl** -> `Data.define` яки класслар; trait -> модульләр (duck typing); мәгълүматлы enum -> һәр вариантка `Data.define` + `case ... in`.
- **Итераторлар**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`; `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` белән `Json(x)` -> `render json: x, status: :created`; extractor-лар (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` JSON ачкычларын билгели.

## Игътибар ителәсе үзенчәлекләр

- **Бөтен сан төрләре** release build-та ташыганда әйләнеп чыга (`wrapping_*` моны ачык күрсәтә), debug-та panic ясый: язма кайсысын икәнен күрсәтә. Ruby-да сан ташмый. `/` нульгә таба кисә (Ruby аска түгәрәкли); `%` бүленүченең тамгасын ала (`remainder`); уңай бүлүчеләр өчен `rem_euclid` -> `%`.
- **Түгәрәкләү**: `f64::round` Ruby кебек ярты кыйммәтләрне нульдән еракка түгәрәкли; `round_ties_even` -> `round(half: :even)`. `format!("{:.2}", x)` икеле кыйммәттә яртыны җөпкә түгәрәкли.
- **Юллар**: `len()` байтларны (`bytesize`); `chars().count()` код нокталарын (`length`) саный. Байт offset-лары белән символ чигендә кисү panic ясый.
- **HashMap** итерациясе тәртибе очраклы: нәтиҗә аннан килсә, сортлагыз; `BTreeMap` сортланган.
- **Float форматы**: `1.0_f64.to_string() == "1"`; Ruby-да `1.0.to_s == "1.0"`.

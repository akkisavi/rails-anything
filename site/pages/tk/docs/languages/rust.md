---
title: "Rust-dan Ruby-a"
description: "Rust konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# Rust-dan Ruby-a

Recorder: köp dilli Rust adapteri (rustc + döredilen driver). Public funksiýalary ýazga alyp bolýar. `analyze` Axum we Actix route'laryny tapýar.

## Konstruksiýalar

- **`Result<T, E>`**: `Err(e)` istisnadyr. Ýalňyşlyk enum-yň wariantlaryny Ruby ýalňyşlyk klaslaryna (`class ParseError < StandardError`) ýa-da nädogry giriş üçin `ArgumentError`-a gabatlaşdyryň. `None` üstünde `panic!`/`unwrap` -> diňe ýazylan ýagdaý görkezende ýalňyşlyk çykaryň.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (false baha bolanda nil-i açyk barlaň); `map`/`and_then` -> `&.then`.
- **Struct + impl** -> `Data.define` ýa-da klaslar; trait'ler -> modullar (duck typing); maglumatly enum'lar -> her wariant üçin `Data.define` + `case ... in`.
- **Iterator'lar**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`; `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` bilen `Json(x)` -> `render json: x, status: :created`; extractor'lar (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` JSON açarlaryny kesgitleýär.

## Näziklikler

- **Bütin san görnüşleri** release build-de daşanda aýlanýar (`wrapping_*` açyk), debug-da panic edýär: ýazgy haýsydygyny görkezýär. Ruby hiç haçan daşmaýar. `/` nola tarap tegeleýär (Ruby aşak); `%` bölünijiniň alamatyny alýar (`remainder`); položitel bölüjiler üçin `rem_euclid` -> `%`.
- **Tegelemek**: `f64::round` Ruby ýaly ýarymy noldan daşlaşdyrýar; `round_ties_even` -> `round(half: :even)`. `format!("{:.2}", x)` ikilik bahadaky ýarymy jübüte tegeleýär.
- **Setirler**: `len()` baýtlary (`bytesize`); `chars().count()` kod nokatlaryny (`length`) sanaýar. Baýt offsetleri boýunça kesmek nyşanyň ortasynda panic edýär.
- **HashMap** iterasiýa tertibi tötänleýin: çykyş ondan gelende tertipläň; `BTreeMap` tertiplenen.
- **Float formaty**: `1.0_f64.to_string() == "1"`; Ruby `1.0.to_s == "1.0"`.



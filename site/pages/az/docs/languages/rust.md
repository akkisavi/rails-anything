---
title: "Rust-dan Ruby-yə"
description: "Rust konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# Rust-dan Ruby-yə

Recorder: çoxdilli Rust adapteri (rustc + yaradılmış driver). Public funksiyalar qeydə alına bilər. Axum və Actix marşrutlarını `analyze` tapır.

## Konstruksiyalar

- **`Result<T, E>`**: `Err(e)` xəta atmaqdır. Xəta enum-unun variantlarını Ruby xəta siniflərinə (`class ParseError < StandardError`) və ya yanlış giriş üçün `ArgumentError`-a uyğunlaşdırın. `None` üzərində `panic!`/`unwrap` -> yalnız qeydə alınmış halda görünəndə xəta atın.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (false dəyər olduqda açıq nil yoxlaması); `map`/`and_then` -> `&.then`.
- **Struct-lar + impl** -> `Data.define` və ya siniflər; trait-lər -> modullar (duck typing); məlumatlı enum-lar -> hər variant üçün `Data.define` + `case ... in`.
- **Iterator-lar**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`; `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` ilə `Json(x)` -> `render json: x, status: :created`; extractor-lar (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` JSON açarlarını müəyyən edir.

## Diqqət ediləcək məqamlar

- **Tam ədəd tipləri** release build-də daşanda dövr edir (açıq şəkildə `wrapping_*`), debug-da panic verir: qeyd hansının baş verdiyini göstərir. Ruby-də daşma olmur. `/` sıfıra doğru kəsir (Ruby aşağı yuvarlaqlaşdırır); `%` bölünənin işarəsini alır (`remainder`); müsbət bölənlər üçün `rem_euclid` -> `%`.
- **Yuvarlaqlaşdırma**: `f64::round` Ruby kimi yarımları sıfırdan uzağa yuvarlaqlaşdırır; `round_ties_even` -> `round(half: :even)`. `format!("{:.2}", x)` ikilik dəyərdə yarımları cütə yuvarlaqlaşdırır.
- **Sətirlər**: `len()` baytları (`bytesize`); `chars().count()` kod nöqtələrini (`length`) sayır. Bayt ofsetləri ilə simvol sərhədində kəsmə panic verir.
- **HashMap** iterasiya sırası təsadüfidir: nəticə ondan gəldikdə sıralayın; `BTreeMap` sıralıdır.
- **Float formatı**: `1.0_f64.to_string() == "1"`; Ruby-də `1.0.to_s == "1.0"`.

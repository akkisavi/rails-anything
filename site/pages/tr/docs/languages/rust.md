---
title: "Rust'tan Ruby'ye"
description: "Rust yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# Rust'tan Ruby'ye

Recorder: polyglot Rust adapter'ı (rustc + üretilen bir driver). Public fonksiyonlar
kaydedilebilir. Axum ve Actix route'larını `analyze` bulur.

## Yapılar

- **`Result<T, E>`**: `Err(e)` bir raise'dir. Hata enum'unun varyantlarını Ruby hata class'larına
  (`class ParseError < StandardError`) ya da geçersiz girdi için `ArgumentError`'a eşle. `None`
  üzerinde `panic!`/`unwrap` -> yalnızca kaydedilen bir vaka gösteriyorsa raise.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (ya da false bir değer olduğunda açık nil
  kontrolü); `map`/`and_then` -> `&.then`.
- **Struct'lar + impl** -> `Data.define` ya da class'lar; trait'ler -> modüller (duck typing);
  veri taşıyan enum'lar -> varyant başına `Data.define` + `case ... in`.
- **Iterator'lar**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` ->
  `reduce`; `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` ile `Json(x)` -> `render json: x, status:
  :created`; extractor'lar (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]` ve `skip_serializing_if` JSON anahtarlarını
  belirler.

## Tuzaklar

- **Tam sayı tipleri** release build'lerde başa sarar (açıkça `wrapping_*`), debug'da panic yapar:
  hangisi olduğunu kayıt gösterir. Ruby asla taşmaz. `/` sıfıra doğru keser (Ruby aşağı yuvarlar);
  `%` bölünenin işaretini alır (`remainder`); pozitif bölenler için `rem_euclid` -> `%`.
- **Yuvarlama**: `f64::round`, Ruby gibi yarım değeri sıfırdan uzağa yuvarlar; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` binary değer üzerinde yarımı çifte yuvarlar.
- **String'ler**: `len()` byte sayar (`bytesize`); `chars().count()` code point sayar (`length`).
  Byte offset'leriyle slicing, karakter sınırında panic yapar.
- **HashMap** iterasyon sırası rastgeledir: çıktı bir HashMap'ten geliyorsa sırala; `BTreeMap`
  sıralıdır.
- **Float formatlama**: `1.0_f64.to_string() == "1"`; Ruby'de `1.0.to_s == "1.0"`.

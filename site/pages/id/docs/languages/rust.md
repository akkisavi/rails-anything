---
title: "Rust ke Ruby"
description: "Pemetaan konstruksi Rust ke Ruby dan Rails serta jebakan yang menyebabkan kasus rekaman berbeda."
---

# Rust ke Ruby

Perekam: adapter Rust poliglot (rustc + driver yang dihasilkan). Fungsi publik dapat direkam.
Rute Axum dan Actix ditemukan oleh `analyze`.

## Konstruksi

- **`Result<T, E>`**: `Err(e)` adalah raise. Petakan varian enum kesalahan ke kelas kesalahan Ruby
  (`class ParseError < StandardError`) atau `ArgumentError` untuk input tidak valid. `panic!`/`unwrap` pada
  `None` -> lempar kesalahan hanya jika kasus rekaman menunjukkannya.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (atau periksa nil secara eksplisit jika false adalah nilai);
  `map`/`and_then` -> `&.then`.
- **Struct + impl** -> `Data.define` atau kelas; trait -> modul (duck typing); enum dengan data
  -> `Data.define` per varian + `case ... in`.
- **Iterator**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` dengan `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; extractor (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` menentukan kunci JSON.

## Jebakan

- **Tipe integer** melakukan wrap pada build release (`wrapping_*` secara eksplisit), panic pada debug:
  rekaman menunjukkan yang terjadi. Ruby tidak pernah overflow. `/` memotong menuju nol (Ruby ke bawah);
  `%` mengambil tanda bilangan yang dibagi (`remainder`); `rem_euclid` -> `%` untuk pembagi positif.
- **Pembulatan**: `f64::round` membulatkan setengah menjauhi nol seperti Ruby; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` membulatkan setengah ke genap pada nilai biner.
- **String**: `len()` menghitung byte (`bytesize`); `chars().count()` menghitung code point (`length`).
  Pemotongan dengan offset byte menyebabkan panic pada batas karakter.
- Urutan iterasi **HashMap** acak: urutkan jika output berasal darinya; `BTreeMap` terurut.
- **Format float**: `1.0_f64.to_string() == "1"`; Ruby `1.0.to_s == "1.0"`.

---
title: "Da Rust a Ruby"
description: "Come i costrutti di Rust si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da Rust a Ruby

Recorder: l'adapter poliglotta per Rust (rustc + un driver generato). Le funzioni pubbliche sono
registrabili. Le route di Axum e Actix vengono trovate da `analyze`.

## Costrutti

- **`Result<T, E>`**: `Err(e)` è un raise. Mappa le varianti dell'enum di errore su classi di errore
  Ruby (`class ParseError < StandardError`) o su `ArgumentError` per gli input non validi.
  `panic!`/`unwrap` su `None` -> raise solo dove un caso registrato lo mostra.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (o un controllo esplicito su nil quando false è
  un valore); `map`/`and_then` -> `&.then`.
- **Struct + impl** -> `Data.define` o classi; trait -> moduli (duck typing); enum con dati
  -> un `Data.define` per variante + `case ... in`.
- **Iteratori**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` con `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; extractor (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]` e `skip_serializing_if` decidono le chiavi JSON.

## Trappole

- I **tipi interi** fanno wrap-around nelle build release (`wrapping_*` in modo esplicito) e vanno
  in panic in debug: la registrazione mostra quale dei due. Ruby non va mai in overflow. `/` tronca
  verso zero (Ruby arrotonda per difetto); `%` prende il segno del dividendo (`remainder`);
  `rem_euclid` -> `%` per divisori positivi.
- **Arrotondamento**: `f64::round` arrotonda la metà lontano da zero come Ruby; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` arrotonda la metà al pari sul valore binario.
- **Stringhe**: `len()` conta i byte (`bytesize`); `chars().count()` conta i code point (`length`).
  Lo slicing per offset in byte va in panic se non cade sul confine di un carattere.
- L'ordine di iterazione di **HashMap** è casuale: ordina dove l'output viene da una HashMap;
  `BTreeMap` è ordinata.
- **Formattazione dei float**: `1.0_f64.to_string() == "1"`; in Ruby `1.0.to_s == "1.0"`.

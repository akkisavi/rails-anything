---
title: "Von Rust nach Ruby"
description: "Wie Rust-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von Rust nach Ruby

Recorder: der polyglotte Rust-Adapter (rustc + ein generierter Treiber). Öffentliche Funktionen
lassen sich aufzeichnen. Routen von Axum und Actix findet `analyze`.

## Konstrukte

- **`Result<T, E>`**: `Err(e)` entspricht einem raise. Bilde die Varianten des Error-Enums auf
  Ruby-Fehlerklassen ab (`class ParseError < StandardError`) oder auf `ArgumentError` für
  ungültige Eingaben. `panic!`/`unwrap` auf `None` -> raise nur dort, wo ein aufgezeichneter Fall
  das zeigt.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (oder eine explizite nil-Prüfung, wenn false
  ein gültiger Wert ist); `map`/`and_then` -> `&.then`.
- **Structs + impl** -> `Data.define` oder Klassen; Traits -> Module (Duck Typing); Enums mit
  Daten -> `Data.define` pro Variante + `case ... in`.
- **Iteratoren**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` mit `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; Extractors (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]` und `skip_serializing_if` bestimmen die
  JSON-Keys.

## Fallstricke

- **Integer-Typen** wrappen in Release-Builds (explizit mit `wrapping_*`) und lösen in Debug-Builds
  eine Panic aus: Die Aufzeichnung zeigt, was zutrifft. Ruby läuft nie über. `/` schneidet Richtung
  null ab (Ruby rundet ab); `%` übernimmt das Vorzeichen des Dividenden (`remainder`);
  `rem_euclid` -> `%` für positive Divisoren.
- **Runden**: `f64::round` rundet die Hälfte weg von null wie Ruby; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` rundet die Hälfte zur geraden Zahl, und zwar auf dem
  Binärwert.
- **Strings**: `len()` zählt Bytes (`bytesize`); `chars().count()` zählt Codepoints (`length`).
  Slicing über Byte-Offsets löst an einer Zeichengrenze eine Panic aus.
- **HashMap**: Die Iterationsreihenfolge ist zufällig: Sortiere, wo die Ausgabe aus einer HashMap
  kam; `BTreeMap` ist sortiert.
- **Float-Formatierung**: `1.0_f64.to_string() == "1"`; in Ruby `1.0.to_s == "1.0"`.

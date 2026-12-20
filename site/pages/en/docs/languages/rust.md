---
title: "Rust to Ruby"
description: "Rust vs Ruby on Rails, whether there is a Rails for Rust, then how Rust constructs map to Ruby and Rails, and the traps that make recorded cases differ."
---

# Rust to Ruby

Recorder: the polyglot Rust adapter (rustc + a generated driver). Public functions are recordable.
Axum and Actix routes are found by `analyze`.

## Rust vs Ruby on Rails

Rust is a language and Rails is a web framework, so the fair comparison is a Rust web stack (Axum
or Actix Web, with SQLx or Diesel) against Ruby with Rails.

| | Rust (Axum / Actix Web) | Ruby on Rails |
|---|---|---|
| Typing | Static, with ownership checked at compile time | Dynamic; RBS or Sorbet if you want types |
| Speed and memory | Close to C, small memory use, no garbage collector | Slower per request; YJIT narrows the gap |
| Build | Cargo; compile times grow with the app | No compile step |
| What's in the box | You pick the pieces: an ORM, templates, a job queue, a mailer | ActiveRecord, migrations, views, Active Job, Action Mailer, an auth generator |
| Changing it later | The compiler catches a lot, but every change goes through it | Fast to change; tests carry the safety |

**Is there a Ruby on Rails for Rust?** The closest is [Loco](https://loco.rs), a Rust framework
modelled on Rails: generators, an ORM, background jobs and mailers in one package. Rails Anything
goes the other way: it moves a Rust app to Rails, not Rails to Rust.

Keep Rust when the service is CPU-bound or latency-critical, or runs where memory is tight. Rails
tends to win for the CRUD-heavy parts of a product, where speed of change matters more than
speed per request.

If you are moving a Rust app to Rails, the rest of this page is how each piece maps, and
[the loop](/docs/concepts/the-loop) is how Rails Anything checks each piece against the original.

## Constructs

- **`Result<T, E>`**: `Err(e)` is a raise. Map the error enum's variants to Ruby error classes
  (`class ParseError < StandardError`) or `ArgumentError` for invalid input. `panic!`/`unwrap` on
  `None` -> raise only where a recorded case shows it.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (or explicit nil check when false is a value);
  `map`/`and_then` -> `&.then`.
- **Structs + impl** -> `Data.define` or classes; traits -> modules (duck typing); enums with data
  -> `Data.define` per variant + `case ... in`.
- **Iterators**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` with `(StatusCode::CREATED, Json(x))` -> `render json: x, status:
  :created`; extractors (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` decide the JSON keys.

## Traps

- **Integer types** wrap in release builds (`wrapping_*` explicitly), panic in debug: the
  recording shows which. Ruby never overflows. `/` truncates toward zero (Ruby floors);
  `%` takes the dividend's sign (`remainder`); `rem_euclid` -> `%` for positive divisors.
- **Rounding**: `f64::round` rounds half away from zero like Ruby; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` rounds half to even on the binary value.
- **Strings**: `len()` counts bytes (`bytesize`); `chars().count()` counts code points (`length`).
  Slicing by byte offsets panics on a char boundary.
- **HashMap** iteration order is random: sort where the output came from one; `BTreeMap` is sorted.
- **Float formatting**: `1.0_f64.to_string() == "1"`; Ruby `1.0.to_s == "1.0"`.

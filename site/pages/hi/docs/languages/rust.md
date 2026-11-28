---
title: "Rust से Ruby"
description: "Rust के constructs Ruby और Rails पर कैसे map होते हैं, और वे traps जिनसे recorded cases अलग निकलते हैं।"
---

# Rust से Ruby

Recorder: polyglot Rust adapter (rustc + एक generated driver)। Public functions record किए जा सकते हैं।
Axum और Actix routes को `analyze` ढूँढ लेता है।

## Constructs

- **`Result<T, E>`**: `Err(e)` एक raise है। Error enum के variants को Ruby error classes पर map करें
  (`class ParseError < StandardError`) या invalid input के लिए `ArgumentError`। `None` पर `panic!`/`unwrap`
  -> सिर्फ़ वहीं raise करें जहाँ कोई recorded case उसे दिखाए।
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (या जब false भी एक value हो तो explicit nil check);
  `map`/`and_then` -> `&.then`।
- **Structs + impl** -> `Data.define` या classes; traits -> modules (duck typing); data वाले enums
  -> हर variant के लिए `Data.define` + `case ... in`।
- **Iterators**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`।
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` के साथ `Json(x)` -> `render json: x, status:
  :created`; extractors (`Path`, `Query`, `Json`) -> `params`।
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` JSON keys तय करते हैं।

## Traps

- **Integer types** release builds में wrap होते हैं (explicitly `wrapping_*`), debug में panic करते हैं:
  recording बताती है कि कौन-सा हुआ। Ruby कभी overflow नहीं होता। `/` zero की ओर truncate करता है (Ruby floor करता है);
  `%` dividend का sign लेता है (`remainder`); positive divisors के लिए `rem_euclid` -> `%`।
- **Rounding**: `f64::round` Ruby की तरह half away from zero round करता है; `round_ties_even` ->
  `round(half: :even)`। `format!("{:.2}", x)` binary value पर half to even round करता है।
- **Strings**: `len()` bytes गिनता है (`bytesize`); `chars().count()` code points गिनता है (`length`)।
  Byte offsets से slicing किसी char boundary पर panic करती है।
- **HashMap** का iteration order random होता है: जहाँ output उससे आया हो वहाँ sort करें; `BTreeMap` sorted होता है।
- **Float formatting**: `1.0_f64.to_string() == "1"`; Ruby में `1.0.to_s == "1.0"`।

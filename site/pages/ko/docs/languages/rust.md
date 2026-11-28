---
title: "Rust에서 Ruby로"
description: "Rust 구문이 Ruby와 Rails에 어떻게 대응하는지, 그리고 기록된 케이스를 어긋나게 만드는 함정."
---

# Rust에서 Ruby로

Recorder: polyglot Rust 어댑터(rustc + 생성된 드라이버). public 함수를 기록할 수 있습니다. Axum과
Actix 라우트는 `analyze`가 찾아냅니다.

## 구문

- **`Result<T, E>`**: `Err(e)`는 raise에 해당합니다. 에러 enum의 variant를 Ruby 에러 클래스
  (`class ParseError < StandardError`)로, 잘못된 입력이라면 `ArgumentError`로 대응시키세요.
  `None`에 대한 `panic!`/`unwrap` -> 기록된 케이스에 나타날 때만 raise.
- **`Option<T>`** -> `nil`. `unwrap_or(d)` -> `|| d`(false가 유효한 값이라면 명시적인 nil 검사),
  `map`/`and_then` -> `&.then`.
- **구조체 + impl** -> `Data.define` 또는 클래스, trait -> 모듈(덕 타이핑), 데이터를 가진 enum
  -> variant마다 `Data.define` + `case ... in`.
- **이터레이터**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`, `fold` -> `reduce`,
  `zip`, `enumerate` -> `zip`, `each_with_index`, `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` 형태의 `Json(x)` -> `render json: x, status:
  :created`, extractor(`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if`가 JSON 키를 결정합니다.

## 함정

- **정수 타입**은 release 빌드에서는 순환하고(명시적으로는 `wrapping_*`), debug 빌드에서는 panic이
  납니다. 어느 쪽인지는 기록에 나타납니다. Ruby는 절대 오버플로하지 않습니다. `/`는 0 쪽으로
  버리고(Ruby는 내림), `%`는 피제수의 부호를 따르며(`remainder`), 제수가 양수라면 `rem_euclid` ->
  `%`입니다.
- **반올림**: `f64::round`는 Ruby처럼 0.5를 0에서 먼 쪽으로 반올림합니다. `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)`는 이진값 기준으로 짝수 쪽 반올림을 합니다.
- **문자열**: `len()`은 바이트 수(`bytesize`), `chars().count()`는 코드 포인트 수(`length`)를 셉니다.
  바이트 오프셋으로 슬라이싱하다가 문자 경계에 걸리면 panic이 납니다.
- **HashMap**의 순회 순서는 무작위입니다. 출력이 HashMap에서 나왔다면 정렬하세요. `BTreeMap`은
  정렬되어 있습니다.
- **float 포맷**: `1.0_f64.to_string() == "1"`이지만 Ruby는 `1.0.to_s == "1.0"`입니다.

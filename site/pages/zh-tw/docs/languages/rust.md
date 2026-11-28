---
title: "從 Rust 到 Ruby"
description: "Rust 的語法結構如何對應到 Ruby 與 Rails，以及會讓錄製案例出現差異的陷阱。"
---

# 從 Rust 到 Ruby

Recorder：polyglot Rust adapter（rustc + 產生的 driver）。public 函式可以錄製。Axum 與 Actix 的路由會由 `analyze` 找出。

## 語法結構

- **`Result<T, E>`**：`Err(e)` 就是 raise。把錯誤 enum 的各個 variant 對應到 Ruby 錯誤類別（`class ParseError < StandardError`），無效輸入則用 `ArgumentError`。對 `None` 呼叫 `panic!`/`unwrap` -> 只有在錄製案例顯示會出錯的地方才拋出錯誤。
- **`Option<T>`** -> `nil`；`unwrap_or(d)` -> `|| d`（當 false 是合法值時，改用明確的 nil 檢查）；`map`/`and_then` -> `&.then`。
- **Struct + impl** -> `Data.define` 或類別；trait -> 模組（duck typing）；帶資料的 enum -> 每個 variant 一個 `Data.define` + `case ... in`。
- **Iterator**：`iter().filter().map().collect::<Vec<_>>()` -> `select.map`；`fold` -> `reduce`；`zip`、`enumerate` -> `zip`、`each_with_index`；`chunks(n)` -> `each_slice(n)`。
- **Axum/Actix**：`Json(x)` 搭配 `(StatusCode::CREATED, Json(x))` -> `render json: x, status: :created`；extractor（`Path`、`Query`、`Json`）-> `params`。
- **serde**：`#[serde(rename_all = "camelCase")]`、`skip_serializing_if` 決定 JSON 的鍵。

## 陷阱

- **整數型別**在 release build 中會繞回（明確使用則是 `wrapping_*`），在 debug build 中會 panic：錄製結果會顯示是哪一種。Ruby 永遠不會溢位。`/` 向零截斷（Ruby 是向下取整）；`%` 的正負號跟隨被除數（`remainder`）；除數為正時 `rem_euclid` -> `%`。
- **四捨五入**：`f64::round` 和 Ruby 一樣，遇到 .5 時遠離零進位；`round_ties_even` -> `round(half: :even)`。`format!("{:.2}", x)` 會依二進位值以四捨六入五成雙處理。
- **字串**：`len()` 計算的是位元組（`bytesize`）；`chars().count()` 計算的是 code point（`length`）。依位元組位移切片時，若落在字元邊界中間會 panic。
- **HashMap** 的迭代順序是隨機的：如果輸出來自 HashMap，請先排序；`BTreeMap` 則是已排序的。
- **浮點數格式化**：`1.0_f64.to_string() == "1"`；Ruby 則是 `1.0.to_s == "1.0"`。

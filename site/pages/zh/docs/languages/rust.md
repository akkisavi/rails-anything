---
title: "从 Rust 到 Ruby"
description: "Rust 的结构如何映射到 Ruby 和 Rails，以及导致录制用例出现差异的陷阱。"
---

# 从 Rust 到 Ruby

录制器：多语言 Rust 适配器（rustc + 生成的驱动程序）。public 函数可以录制。`analyze` 能识别 Axum 和 Actix 的路由。

## 语言结构

- **`Result<T, E>`**：`Err(e)` 相当于一次 raise。把错误枚举的各个变体映射为 Ruby 错误类（`class ParseError < StandardError`），无效输入则用 `ArgumentError`。对 `None` 的 `panic!`/`unwrap` -> 只有在录制的用例体现时才 raise。
- **`Option<T>`** -> `nil`；`unwrap_or(d)` -> `|| d`（当 false 是合法值时显式判断 nil）；`map`/`and_then` -> `&.then`。
- **结构体 + impl** -> `Data.define` 或类；trait -> 模块（鸭子类型）；带数据的枚举 -> 每个变体一个 `Data.define` + `case ... in`。
- **迭代器**：`iter().filter().map().collect::<Vec<_>>()` -> `select.map`；`fold` -> `reduce`；`zip`、`enumerate` -> `zip`、`each_with_index`；`chunks(n)` -> `each_slice(n)`。
- **Axum/Actix**：`Json(x)` 配合 `(StatusCode::CREATED, Json(x))` -> `render json: x, status: :created`；提取器（`Path`、`Query`、`Json`）-> `params`。
- **serde**：`#[serde(rename_all = "camelCase")]`、`skip_serializing_if` 决定 JSON 的键。

## 陷阱

- **整数类型**在 release 构建中会回绕（显式使用 `wrapping_*`），在 debug 构建中会 panic：录制结果会显示是哪一种。Ruby 永远不会溢出。`/` 向零截断（Ruby 向下取整）；`%` 的结果符号与被除数相同（`remainder`）；对于正除数，`rem_euclid` -> `%`。
- **舍入**：`f64::round` 与 Ruby 一样把 .5 远离零舍入；`round_ties_even` -> `round(half: :even)`。`format!("{:.2}", x)` 对二进制值做取偶舍入。
- **字符串**：`len()` 统计字节数（`bytesize`）；`chars().count()` 统计码点数（`length`）。按字节偏移切片时，如果没有落在字符边界上会 panic。
- **HashMap** 的遍历顺序是随机的：如果输出来自 HashMap 就要排序；`BTreeMap` 是有序的。
- **浮点数格式化**：`1.0_f64.to_string() == "1"`；而 Ruby 中 `1.0.to_s == "1.0"`。

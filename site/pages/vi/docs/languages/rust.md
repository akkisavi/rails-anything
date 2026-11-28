---
title: "Từ Rust sang Ruby"
description: "Cách các cấu trúc Rust ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ Rust sang Ruby

Bộ ghi: adapter Rust đa ngôn ngữ (rustc + driver được tạo tự động). Có thể ghi các hàm public. `analyze` tìm route Axum và Actix.

## Cấu trúc

- **`Result<T, E>`**: `Err(e)` là một ngoại lệ. Ánh xạ từng biến thể của enum lỗi sang lớp lỗi Ruby (`class ParseError < StandardError`) hoặc `ArgumentError` cho dữ liệu đầu vào không hợp lệ. `panic!`/`unwrap` trên `None` -> chỉ phát sinh lỗi khi trường hợp đã ghi cho thấy điều đó.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (hoặc kiểm tra nil tường minh khi false là một giá trị); `map`/`and_then` -> `&.then`.
- **Struct + impl** -> `Data.define` hoặc lớp; trait -> module (duck typing); enum có dữ liệu -> `Data.define` cho mỗi biến thể + `case ... in`.
- **Iterator**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`; `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `Json(x)` với `(StatusCode::CREATED, Json(x))` -> `render json: x, status: :created`; extractor (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` quyết định các khóa JSON.

## Điểm dễ mắc lỗi

- **Kiểu số nguyên** quay vòng khi tràn trong bản release (`wrapping_*` thực hiện tường minh), panic trong bản debug: bản ghi cho biết trường hợp nào. Ruby không bao giờ tràn. `/` làm tròn về 0 (Ruby làm tròn xuống); `%` lấy dấu của số bị chia (`remainder`); `rem_euclid` -> `%` với số chia dương.
- **Làm tròn**: `f64::round` làm tròn số giữa ra xa 0 như Ruby; `round_ties_even` -> `round(half: :even)`. `format!("{:.2}", x)` làm tròn số giữa về số chẵn trên giá trị nhị phân.
- **Chuỗi**: `len()` đếm byte (`bytesize`); `chars().count()` đếm điểm mã (`length`). Cắt theo offset byte gây panic nếu nằm giữa một ký tự.
- Thứ tự duyệt **HashMap** là ngẫu nhiên: sắp xếp khi đầu ra đến từ HashMap; `BTreeMap` được sắp xếp.
- **Định dạng số thực**: `1.0_f64.to_string() == "1"`; Ruby `1.0.to_s == "1.0"`.

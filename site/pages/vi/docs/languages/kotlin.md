---
title: "Từ Kotlin sang Ruby"
description: "Cách các cấu trúc Kotlin ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ Kotlin sang Ruby

Bộ ghi: adapter Kotlin đa ngôn ngữ (kotlinc + driver Java). Có thể ghi các hàm cấp cao nhất. `analyze` tìm route Ktor và Spring (Kotlin); đọc java.md về Spring.

## Cấu trúc

- **An toàn null**: `String?` -> có thể là `nil`; `?.` -> `&.`; `?:` -> `||` (khi false không phải là giá trị) hoặc `.nil? ? d : x`; `!!` -> chỉ phát sinh lỗi giống `NoMethodError` khi trường hợp đã ghi cho thấy điều đó.
- **Lỗi**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`; `check()` -> `RuntimeError` (IllegalStateException); `error(msg)` -> `raise msg`.
- **Data class** -> `Data.define` (so sánh theo giá trị, `with` thay cho `copy`).
- **Sealed class / `when`** -> khớp mẫu `case ... in` hoặc `case` theo lớp.
- **Collection**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` -> `map/select/reduce/group_by/index_by/sum/join`. `listOf` bất biến: dùng `freeze` nếu việc sửa đổi sẽ là lỗi.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## Điểm dễ mắc lỗi

- Các vấn đề về số giống Java: `Int` tràn sẽ quay vòng, `/` chia nguyên làm tròn về 0, `%` lấy dấu của số bị chia (`remainder`), `roundToInt()` làm tròn số giữa lên phía +vô cùng (`2.5 -> 3`, `-2.5 -> -2`).
- `String.length` đếm đơn vị UTF-16; `substring` phát sinh `StringIndexOutOfBoundsException` (-> `IndexError`) ở nơi Ruby trả về `nil`.
- `toInt()` trên chuỗi phát sinh `NumberFormatException` (-> `ArgumentError`, như `Integer(s)`); `toIntOrNull()` -> `Integer(s, exception: false)`.

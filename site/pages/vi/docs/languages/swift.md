---
title: "Từ Swift sang Ruby"
description: "Cách các cấu trúc Swift ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ Swift sang Ruby

Bộ ghi: adapter Swift đa ngôn ngữ (swiftc + driver được tạo tự động). Có thể ghi các hàm tự do và phương thức static. Route Vapor được kiểm tra qua ghi/phát lại ứng dụng.

## Cấu trúc

- **`throws`**: `throw ValidationError.empty` -> `raise ValidationError, "empty"` với một lớp Ruby tương ứng cho mỗi enum lỗi, hoặc `ArgumentError` cho dữ liệu đầu vào không hợp lệ thông thường.
- **Optional**: `String?` -> `nil`; `if let`/`guard let` -> `return ... if x.nil?`; `??` -> `.nil? ? d : x`; ép mở gói `!` -> chỉ phát sinh lỗi khi trường hợp đã ghi cho thấy điều đó.
- **Struct/enum**: kiểu giá trị -> `Data.define`; enum có giá trị liên kết -> `Data.define` cho từng trường hợp + `case ... in`; khóa `Codable` quyết định tên JSON (`CodingKeys`).
- **Collection**: `map/filter/reduce/compactMap/first(where:)/sorted(by:)` -> `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: `app.get("x", ":id") { req in ... }` -> route + action; `req.parameters.get("id")` -> `params[:id]`; `Abort(.notFound)` -> `head :not_found` với phần thân đã ghi.

## Điểm dễ mắc lỗi

- **Tràn số nguyên gây lỗi** (crash) thay vì quay vòng; `&+` quay vòng. `/` chia nguyên làm tròn về 0 (Ruby làm tròn xuống); `%` lấy dấu của số bị chia (`remainder`).
- **Làm tròn**: `rounded()` làm tròn số giữa ra xa 0 (Ruby `round`); `.toNearestOrEven` -> `round(half: :even)`. `String(format: "%.2f")` -> `format("%.2f")`.
- **Chuỗi**: `count` đếm cụm ký tự hiển thị (emoji có màu da là 1); `length` của Ruby đếm điểm mã: dùng `s.grapheme_clusters.length`. Truy cập chỉ số dùng `String.Index`, không dùng số nguyên.
- Thứ tự **Dictionary** là ngẫu nhiên: sắp xếp khi đầu ra đến từ Dictionary.

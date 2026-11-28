---
title: "Từ PHP và Laravel sang Ruby"
description: "Cách các cấu trúc PHP và Laravel ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ PHP và Laravel sang Ruby

Bộ ghi: adapter PHP đa ngôn ngữ (hàm và phương thức static được gọi qua driver tạo tự động). `analyze` tìm route Laravel (`Route::get`).

## Từ Laravel sang Rails (hai framework khá gần nhau)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (giữ tiền tố `/api`) |
| Controller + `Request $request` | action của controller + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` với phần thân đã ghi |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | layout ERB (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Model Eloquent, quan hệ, scope, cast | model ActiveRecord, association, scope, `attribute`/serializer |
| Migration | migration Rails, nhưng trước tiên giữ các bảng hiện có (ADR) |
| Form Request / `$request->validate([...])` | validation của model hoặc form object |
| Middleware | `before_action` / middleware Rack |
| Queue / Job | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Xác thực Sanctum / Breeze | trình tạo xác thực Rails; hash bcrypt có thể dùng tiếp (`$2y$` -> `$2a$`) |

## Cấu trúc

- **Lỗi**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` -> `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; ngoại lệ riêng của ứng dụng giữ nguyên tên.
- **Mảng là map có thứ tự**: mảng PHP có khóa `0..n-1` là danh sách JSON; nếu có khoảng trống (sau `unset` hoặc `array_filter`) thì trở thành object JSON. Dùng ngữ nghĩa `array_values` (`values`) khi bản ghi cho thấy danh sách.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` là true với `0`, `"0"`, `""`, `[]`, `null`.
- **Chuỗi**: `strlen` đếm byte (`bytesize`); `mb_strlen` đếm ký tự (`length`). Nối bằng `.` -> nội suy chuỗi.

## Điểm dễ mắc lỗi

- **So sánh lỏng** (`==`, `in_array` không strict): `"1" == 1`, `"abc" == 0` (PHP 7). Chuyển đổi kiểu tường minh khi trường hợp đã ghi phụ thuộc vào nó.
- **Làm tròn**: `round(2.5) == 3` và `round(-2.5) == -3` (số giữa ra xa 0) như `round` của Ruby. `intdiv` làm tròn về 0; `%` lấy dấu số bị chia (`remainder`); `/` trả về int khi chia hết (`4 / 2 === 2`), nếu không thì trả về float.
- **Tràn int** âm thầm chuyển thành float.
- Theo mặc định `json_encode` escape `/` thành `\/` và unicode thành `\uXXXX`: văn bản phần thân khác nhau nhưng JSON đã phân tích là bằng nhau (phát lại so sánh JSON đã phân tích).
- `sort`, `usort` không ổn định trước PHP 8.

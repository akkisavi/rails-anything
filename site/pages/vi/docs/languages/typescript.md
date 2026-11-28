---
title: "Từ TypeScript và JavaScript sang Ruby"
description: "Cách các cấu trúc TypeScript và JavaScript ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ TypeScript và JavaScript sang Ruby

Bộ ghi: adapter Node (các module được import; TypeScript được biên dịch trước). Framework: `analyze` tìm route Express, Fastify, Koa, NestJS; trang React/Vue/Angular/Svelte/Next.js trở thành view ERB (đọc frontend.md).

## Cấu trúc

- **Lỗi**: `throw new Error(m)` -> `raise m` (RuntimeError); `TypeError` -> `TypeError`; `RangeError` -> `RangeError` (hoặc ArgumentError); `class X extends Error` tùy chỉnh -> `class X < StandardError`. Promise bị từ chối là một ngoại lệ.
- **null / undefined** -> `nil`. Khóa object chứa `undefined` biến mất khỏi `JSON.stringify`; giá trị `nil` vẫn là `null` trong `render json:` của Rails. Dùng `compact` khi bản gốc dựa vào việc khóa undefined biến mất.
- **Số**: một kiểu `number`. Kết quả nguyên trở về dưới dạng int trong bản ghi; kết quả có phần lẻ dưới dạng float. `Number.isInteger(5.0)` là true. Trả về `Integer` khi bản ghi cho thấy int.
- **Giá trị đúng/sai**: `0`, `""`, `NaN`, `null`, `undefined` là false trong JS; Ruby chỉ có `nil`/`false`. `x || default` -> `x.presence || default` cho chuỗi, kiểm tra zero tường minh cho số. `??` -> `x.nil? ? default : x`.
- **Mảng**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`. `arr.sort()` không có hàm so sánh sắp xếp **như chuỗi** (`[10, 9, 1].sort() == [1, 10, 9]`): chuyển thành `sort_by(&:to_s)`. `sort((a, b) => a - b)` -> `sort`.
- **Object** giữ thứ tự chèn, trừ các khóa giống số nguyên được JS đặt đầu tiên theo thứ tự tăng dần. Spread `{...a, ...b}` -> `a.merge(b)`. Optional chaining `a?.b` -> `a&.dig(:b)` / `&.`.
- **Chuỗi**: `length` và chỉ số đếm đơn vị mã UTF-16: một emoji là 2. Ruby đếm điểm mã. Khi emoji hoặc ký tự ngoài BMP ảnh hưởng đến độ dài, lát cắt hoặc chỉ số, trường hợp đã ghi sẽ cho thấy điều đó; dùng `s.encode("UTF-16LE").bytesize / 2` để khớp độ dài. `substring` hoán đổi đối số ngược; `slice` nhận số âm. `toUpperCase` không phụ thuộc locale như `upcase`.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`; `res.status(201).json(x)` -> `render json: x, status: :created`; `res.redirect(path)` -> `redirect_to path` (cả hai là 302); middleware -> `before_action` / middleware Rack; `express.static` -> `public/`.
- **Async**: chuỗi `await` trở thành lời gọi tuần tự; `Promise.all` trên I/O -> tuần tự, hoặc chỉ dùng thread khi ADR nói độ trễ quan trọng.
- **Mongoose / Prisma / Sequelize / TypeORM** -> model ActiveRecord; tài liệu Mongo cần quyết định schema (ADR) hoặc gem mongoid.

## Điểm dễ mắc lỗi

- **Làm tròn**: `Math.round(-2.5) == -2` (số giữa về +vô cùng); Ruby `-2.5.round == -3`. Dùng `(x + 0.5).floor`. `toFixed(2)` làm tròn giá trị nhị phân: `(1.005).toFixed(2) == "1.00"`; Ruby `format("%.2f", 1.005) == "1.00"` cũng vậy, nhưng `1.005.round(2) == 1.01`: dùng `format`.
- **Chia nguyên**: `7 / 2 == 3.5`; `Math.floor(7 / 2)` làm tròn xuống, `Math.trunc` làm tròn về 0 (khác nhau với số âm). `%` lấy dấu số bị chia (`-7 % 2 == -1`); Ruby lấy dấu số chia (`1`): dùng `remainder`.
- **Regex**: không có cờ `u` nghĩa là `\w` là ASCII (giống Ruby). `/g` với `.test()` giữ trạng thái `lastIndex` giữa các lần gọi: chỉ chuyển lỗi này nếu đã ghi nhận.
- **Ngày**: tháng của `new Date(y, m, d)` bắt đầu từ 0; `Date.parse` của chuỗi chỉ có ngày là UTC.
- **parseInt("12px") == 12**; Ruby `Integer("12px")` phát sinh lỗi: dùng `"12px".to_i` (nhưng `to_i` trả về 0 khi `parseInt` trả về `NaN`).
- **Ép kiểu `==`** (`"1" == 1`): chuyển đổi kiểu tường minh khi trường hợp đã ghi phụ thuộc vào nó.

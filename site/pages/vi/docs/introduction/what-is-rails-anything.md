---
title: "Rails Anything là gì"
description: "Chuyển một ứng dụng sang Ruby on Rails từng phần một, đối chiếu với bản gốc ở mọi bước."
---

# Rails Anything là gì

Rails Anything chuyển một ứng dụng viết bằng TypeScript, JavaScript, Python, Go, Java/Spring Boot,
Kotlin, C#, PHP, Rust hoặc Swift sang **Ruby on Rails 8** với Hotwire (Turbo + Stimulus), Tailwind CSS
và daisyUI. Nó làm việc này từng phần một, và chứng minh mỗi phần hoạt động giống hệt bản gốc.

Coding agent của bạn viết code Ruby. Rails Anything cung cấp cho nó dữ liệu chuẩn: **hành vi đã ghi lại**
của bản gốc chính là spec, không phải test của nó, cũng không phải cách ai đó đọc hiểu code.

## Nó làm gì, và không làm gì

Rails Anything không dịch code. Nó cung cấp những thứ agent không thể đoán ra:

- **một kế hoạch**: `analyze` liệt kê ngôn ngữ, framework, route, template và function theo từng đợt,
  mọi dependency kèm thứ tương đương trong Rails, và các quyết định cần thống nhất với bạn;
- **một bản ghi**: `record` chạy các function của bản gốc với input được sinh ra và input bạn đưa vào, còn
  `app record` lưu lại phản hồi của mọi HTTP request (hoặc lần gọi CLI), kể cả side effect;
- **một ứng dụng đang chạy**: front door đặt Rails phía trước bản gốc và proxy mọi route
  mà Rails chưa đảm nhận, nên ứng dụng vẫn hoạt động suốt quá trình;
- **một phán quyết**: `diff` và `app replay` so sánh bản port Rails với bản ghi, và một phần chỉ
  được coi là xong khi `gate` pass.

## Thế nào là xong

Hành vi, không phải test của bạn. Một phần được coi là xong khi `gate` pass: mọi case đã ghi đều khớp, và các
bước kiểm tra về bản ghi bị sửa, stub, câu trả lời đã ghi bị dán vào bản port, nhánh lỗi chưa được ghi,
số test ít hơn trước, rubocop và brakeman đều pass. `bin/rails test` của bạn cũng được chạy.

## Mọi thứ nằm ở đâu

Mọi thứ nó tạo ra đều nằm trong `<repo>/rails/`: ứng dụng Rails, và `rails/port/` chứa kế hoạch,
các quyết định, bảng thuật ngữ, quy tắc, các case đã ghi và bản đồ port. Bản gốc không bao giờ bị sửa đổi.

## Tiếp theo

- [Bắt đầu nhanh](/vi/docs/introduction/quick-start)
- [Vòng lặp](/vi/docs/concepts/the-loop)
- [Port cả một ứng dụng](/vi/docs/whole-apps/overview)

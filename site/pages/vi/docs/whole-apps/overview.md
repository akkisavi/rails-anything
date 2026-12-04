---
title: "Port cả một ứng dụng"
description: "Từ ứng dụng gốc đến một ứng dụng Rails 8 độc lập, luôn chạy được ở mọi bước."
---

# Port cả một ứng dụng

Mục tiêu: một ứng dụng Rails 8 độc lập (Hotwire, Tailwind, daisyUI) làm được những gì bản gốc làm,
còn bản gốc chỉ được giữ lại để tham chiếu. Ứng dụng luôn chạy được ở mọi bước:

1. **Grill**: mọi quyết định mà bản port phụ thuộc vào đều được chốt với bạn và ghi thành ADR trong
   `rails/port/DECISIONS.md`.
2. **Record** toàn bộ ứng dụng qua HTTP hoặc CLI: [Record và replay](/vi/docs/whole-apps/record-replay).
3. **Front door**: Rails đảm nhận entry point và proxy những gì chưa được port:
   [Front door và wire](/vi/docs/whole-apps/front-door).
4. **Port từng route một**, bắt đầu từ đợt thấp nhất, replay sau mỗi route.
5. **Lift** khi không còn gì fallback: [Lift và cut-over](/vi/docs/whole-apps/lift).

## Các quyết định

- **Hình dạng và phạm vi**: những entry point nào, giữ mọi tính năng hay bỏ các tính năng không còn dùng, khu vực admin, API.
- **Frontend**: dựng lại mọi trang bằng ERB + Turbo + Stimulus + daisyUI (mặc định); dùng theme nào.
- **Mức tương đương**: JSON khớp chính xác (mặc định); HTML theo text hiển thị (mặc định), chỉ status, hoặc khớp chính xác.
- **Dữ liệu**: dùng cùng database và bảng trước, hay một schema mới kèm data migration.
- **Auth và session**: định dạng hash mật khẩu, cookie và API token phải tiếp tục hoạt động.
- **Tương thích**: URL, tên field JSON, status code, biến môi trường, upload, webhook, email.
- **Tác vụ nền và realtime**: Active Job trên Solid Queue; Action Cable / Turbo Streams.
- **Checkpoint và cut-over**: khi nào dừng lại chờ bạn đồng ý, và môi trường deploy đích.

## Bản đồ

Một bản port cả ứng dụng kéo dài hơn một phiên làm việc, nên `rails/port/MAP.md` mang nó qua các phiên: mục
tiêu, danh mục các ADR, mọi route và unit kèm trạng thái (`open`, `claimed`, `done`), các câu hỏi
còn mở và những gì nằm ngoài phạm vi. `rails-anything app status <repo> --write` sinh ra
`rails/port/PORT_MAP.md` từ những gì đo được.

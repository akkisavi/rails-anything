---
title: "Những gì nó không bắt được"
description: "Việc qua được gate chứng minh điều gì, và không chứng minh điều gì."
---

# Những gì nó không bắt được

Pass nghĩa là bản port Rails khớp với mọi case đã được ghi lại, không hơn.

- **Hành vi chưa được ghi** thì không được kiểm tra. Hãy thêm case cho từng trang, form, nhánh lỗi và
  trạng thái đã đăng nhập; `gate` chỉ ra các dòng `raise`/`throw` mà chưa case nào chạm tới.
- **Tính ngẫu nhiên** không thể khớp giữa các ngôn ngữ. Hãy biến giá trị ngẫu nhiên thành một tham số.
- **Thời gian** chỉ khớp khi dùng `--pin-clock`.
- **Khác biệt nền tảng** (mã errno, quy tắc đường dẫn) có thể hiện ra thành diff thật khi bản gốc
  và bản port chạy trên các hệ điều hành khác nhau.
- **Phép cộng số thực**: CPython 3.12+ dùng phép cộng có bù sai số, điều mà `Array#sum` của Ruby không
  tái tạo được chính xác đến từng bit.
- **HTML** mặc định được so sánh theo text hiển thị: thay đổi markup thì thoải mái, thay đổi câu chữ thì không.

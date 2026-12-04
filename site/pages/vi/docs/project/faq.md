---
title: "Câu hỏi thường gặp"
description: "Những câu hỏi thường gặp về Rails Anything."
---

# Câu hỏi thường gặp

## Nó có dịch code của tôi không?

Không. Coding agent của bạn viết code Ruby. Rails Anything ghi lại hành vi của bản gốc, giữ
ứng dụng chạy phía sau một front door Rails, và cho biết khi nào từng phần khớp.

## Nó có thay đổi bản gốc không?

Không. Mọi thứ nó tạo ra đều nằm trong `<repo>/rails/`. `--from-tests` instrument một file nguồn trong khi
test của bạn chạy và khôi phục nó nguyên vẹn từng byte sau đó.

## Chạy nó trên ứng dụng của tôi có an toàn không?

Việc ghi lại sẽ chạy code thật của bản gốc. Hãy làm việc trên một bản sao, với database test (`--db-reset`).
Đừng bao giờ trỏ nó vào dữ liệu production.

## Tại sao lại là Rails, Hotwire và daisyUI?

Đây là stack đích mặc định: HTML render phía server với Turbo và Stimulus, được tạo kiểu bằng
Tailwind và daisyUI. Các ADR của bạn có thể chọn khác.

## Ý tưởng này đến từ đâu?

Rails Anything lấy cảm hứng từ [rust-anything](https://github.com/erkamyaman/rust-anything) của
Erkam Yaman, công cụ chuyển ứng dụng sang Rust theo cùng cách. Nếu bạn đang chuyển code sang Rust, hãy dùng nó.

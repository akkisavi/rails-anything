---
title: "Diff, known diffs và drift"
description: "Phát lại các case đã ghi trên bản port Ruby."
---

# Diff, known diffs và drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` phát lại mọi case đã ghi trên bản port Ruby. Kết quả phải là **N/N**. Nó nhóm các
chỗ không khớp lại và chỉ ra nơi mỗi case bắt đầu khác. Một chỗ không khớp là một khác biệt về hành vi: hãy sửa bản port,
đừng bao giờ sửa bản ghi.

## Giá trị được so sánh như thế nào

- Các họ lỗi được ánh xạ giữa các ngôn ngữ: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; `Error` / `RuntimeException` thông thường -> `RuntimeError`.
- Message chỉ được so sánh khi dùng `diff --messages`.
- Số giữ nguyên kiểu: `diff` phân biệt được `1` với `1.0`.

## Bế tắc (stalled)

Khi ba lần sửa bản port liên tiếp không làm tăng thêm case nào khớp, `diff` báo bản port đang
**stalled**. Hãy ngừng sửa, đưa các chỗ còn chưa khớp cho người dùng xem và hỏi họ: có thể họ biết
quy tắc còn thiếu.

## Known diffs

Bản port giữ nguyên hành vi, kể cả bug. Hãy port một bug đã biết đúng như nó vốn có; sửa nó trong một thay đổi riêng sau khi
`gate` pass, ghi từng case bị thay đổi vào `rails/port/known-diffs.jsonl`
(`{"unit", "args", "actual", "reason"}`) và có sự đồng ý của người dùng.

## Drift

```sh
rails-anything drift <repo>
```

Bản gốc vẫn tiếp tục thay đổi? `drift` chạy lại bản gốc trên mọi case unit và case HTTP/CLI đã ghi,
rồi liệt kê những gì giờ trả lời khác đi, cùng các route chưa có case nào ghi lại. Với mỗi unit bị drift,
hãy `record` lại, rồi `diff`: các chỗ không khớp mới chính là những gì đã thay đổi ở upstream.

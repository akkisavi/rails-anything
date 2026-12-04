---
title: "Vòng lặp"
description: "Một migration diễn ra thế nào: plan, record, front door, port, diff, gate, lift."
---

# Vòng lặp

Bản gốc luôn là nguồn chuẩn. Một migration đi qua cùng các bước cho mọi
phần, và `rails-anything go` cho bạn (hoặc agent của bạn) biết bước nào là tiếp theo.

1. **Plan**: `analyze` viết `rails/port/PLAN.md` gồm các đợt và các quyết định. Bạn chốt
   các quyết định; chúng được ghi vào `rails/port/DECISIONS.md` dưới dạng ADR.
2. **Record**: `app record` ghi lại phản hồi của toàn bộ ứng dụng; `record` ghi lại những gì từng
   function trả về, raise và in ra.
3. **Front door**: `app front-door` đặt Rails phía trước bản gốc. Mọi route mà Rails chưa
   đảm nhận đều được proxy về bản gốc, nên ứng dụng vẫn tiếp tục chạy.
4. **Port**: agent của bạn port từng route hoặc từng unit một: `bridge` tạo khung Ruby, còn
   agent viết code Ruby.
5. **Verify**: `diff` (cho unit) và `app replay` (cho route) so sánh bản port với bản ghi.
6. **Gate**: một phần được coi là xong khi `gate` pass.
7. **Lift**: khi không còn gì fallback về bản gốc, `app lift` gỡ bỏ proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Mỗi lần chạy sẽ chuyển sang giai đoạn tiếp theo và ghi task kế tiếp vào `rails/port/TASK.md`. Lần chạy đầu tiên
sẽ phân tích rồi dừng lại chờ quyết định của bạn; `go` chờ cho đến khi `DECISIONS.md` có ít nhất một ADR.

## Các đợt (wave)

`analyze` sắp xếp công việc theo từng đợt, từ thấp lên cao, để model và service của một route đã là Ruby trước
khi đến controller của nó:

| Đợt | Những gì được chuyển |
|---|---|
| 1 | Model |
| 2 | Business logic |
| 3 | Route và controller |
| 4 | View |
| 5 | Job và mailer |
| 6 | Lift |

Các unit trong cùng một đợt không phụ thuộc lẫn nhau, nên một đợt có thể được port song song.

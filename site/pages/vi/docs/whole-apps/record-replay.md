---
title: "Record và replay"
description: "Ghi lại phản hồi của mọi HTTP request, kể cả side effect, và phát lại qua Rails."
---

# Record và replay

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Lệnh khởi động đọc `PORT` hoặc dùng `{port}` (dùng `--port` nếu port cố định). Các route GET không có
tham số được phát hiện từ code; mọi thứ khác lấy từ `inputs.jsonl`
(mỗi dòng một `{"name", "method", "path", "headers", "body"}`).

Mỗi case lưu status, redirect, JSON và text của trang. **Mỗi GET chạy hai lần**: các giá trị
thay đổi giữa hai lần chạy sẽ thành wildcard `[..]`.

## Side effect

Một bản port quên trừ tiền thẻ hoặc quên gửi biên nhận phải fail:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` trỏ chính setting của ứng dụng tới một bản thay thế chạy local, ghi lại mọi
lời gọi: `http`, `smtp`, `smtp_host` và `smtp_port`. `--db-dump` chạy sau mỗi request không phải GET,
và các dòng dữ liệu của nó là một phần của case. Replay set cùng các biến đó cho ứng dụng Rails, và ứng dụng này
cũng phải đọc chúng.

## Ứng dụng CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Liệt kê các lần gọi trong `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Mỗi lần gọi chạy hai lần trong
một bản sao dùng một lần của repo; exit code, stdout, stderr và các file nó ghi ra chính là case.

## Replay

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Các trang được so sánh theo text hiển thị, nên markup có thể mới nhưng mọi heading, label, giá tiền và
trạng thái rỗng vẫn phải còn đó. JSON phải khớp chính xác.

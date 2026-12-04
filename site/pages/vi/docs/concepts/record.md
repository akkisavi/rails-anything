---
title: "Record"
description: "Ghi lại những gì function gốc trả về, raise và in ra."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` chạy bản gốc với input được sinh ra và input bạn đưa vào, rồi lưu những gì mỗi lời gọi trả về,
raise và in ra vào `rails/port/cases/*.jsonl`. Các case này là spec mà bản port phải khớp.

## Test của bạn trở thành case

`--from-tests -- <test command>` chạy chính test suite của bản gốc với function đã được instrument
(Python, TypeScript, JavaScript), và mỗi lời gọi khác nhau mà nó thực hiện sẽ trở thành một case bên cạnh các case
được sinh ra (`--no-generate` nếu chỉ muốn dùng các case này). File nguồn được khôi phục nguyên vẹn từng byte
sau đó, kể cả khi bị crash.

## Đồng hồ

Khi function đọc đồng hồ (`datetime.now`, `Date.now`, `time.time`, `date.today`), hãy ghi lại
với `--pin-clock`. Khi đó bản gốc sẽ thấy thời điểm 2026-01-01T00:00:00Z, và `diff` chạy bản port với
`Time.now`, `Date.today` và `DateTime.now` bị đóng băng ở cùng thời điểm đó.

Số ngẫu nhiên không thể khớp giữa các ngôn ngữ: thay vào đó, hãy biến giá trị ngẫu nhiên thành một tham số (hoặc inject một
generator).

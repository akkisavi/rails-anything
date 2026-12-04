---
title: "Lift và cut-over"
description: "Gỡ bỏ proxy khi không còn gì fallback, rồi cut-over."
---

# Lift và cut-over

Khi tỷ lệ fallback bằng 0 và mọi unit đều pass `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Thứ còn lại là một ứng dụng Rails thuần.

## Sau khi lift

Ứng dụng Rails không còn phải mô phỏng cấu trúc của bản gốc nữa. Có thể tiếp theo là một đợt tái cấu trúc (RESTful
resource, concern, form object, Turbo Stream ở những chỗ bản gốc dùng polling), từng thay đổi
một, với replay pass sau mỗi thay đổi.

## Cut-over

Bạn quyết định thời điểm cut-over. Hãy giữ `app replay`, `bin/rails test` và `drift` chạy trong CI khi
bản gốc vẫn đang được phát triển. Với những bước chỉ bạn mới làm được (DNS, secret, deploy production,
khai tử bản gốc), agent sẽ viết `rails/port/cutover.sh`: một script tương tác dẫn bạn
qua từng bước một và đưa ra cách quay lui ở mỗi bước.

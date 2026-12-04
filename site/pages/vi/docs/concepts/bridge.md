---
title: "Bridge"
description: "Sinh khung Ruby cho một function của bản gốc."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Unit là các function của bản gốc: quy tắc tính giá, parser, validator, formatter. `bridge`
viết khung Ruby trong `rails/app/services/<module>.rb` (module method, hoặc một class cho
service object không có state) và task tiếp theo trong `rails/port/TASK.md`.

`bridge` không bao giờ ghi đè một method đã tồn tại.

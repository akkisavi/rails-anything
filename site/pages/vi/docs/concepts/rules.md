---
title: "Quy tắc"
description: "Hành vi bạn đã chỉnh sửa, được mọi phần sau tuân theo."
---

# Quy tắc

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

Khi bạn chỉnh sửa cách bản port hoạt động, agent sẽ thêm nó thành một quy tắc ngay lập tức. Mọi phần sau
đều đọc các quy tắc trước khi viết code, nên cùng một lỗi sẽ không lặp lại lần hai. Quy tắc nằm trong
`rails/port/RULES.md`.

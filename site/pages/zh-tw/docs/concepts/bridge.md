---
title: "Bridge"
description: "為原版的某個函式產生 Ruby 骨架。"
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

單元指的是原版的函式：計價規則、解析器、驗證器、格式化工具等。`bridge` 會在 `rails/app/services/<module>.rb` 寫出 Ruby 骨架（模組方法，或是無狀態 service object 用的類別），並把下一個任務寫進 `rails/port/TASK.md`。

`bridge` 絕不會覆寫已經存在的方法。

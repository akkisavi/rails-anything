---
title: "Bridge"
description: "为原应用的某个函数生成 Ruby 骨架代码。"
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

单元（unit）就是原应用的函数：定价规则、解析器、校验器、格式化器。`bridge` 会在 `rails/app/services/<module>.rb` 中写入 Ruby 骨架代码（模块方法，或者用于无状态 service object 的类），并在 `rails/port/TASK.md` 中写入下一个任务。

`bridge` 绝不会覆盖已经存在的方法。

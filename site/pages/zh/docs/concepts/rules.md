---
title: "Rules"
description: "你纠正过的行为，之后的每个部分都会遵守。"
---

# Rules

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

当你纠正移植版的行为时，Agent 会立即把它添加为一条规则。之后的每个部分在写代码前都会先读取这些规则，因此同样的错误不会犯第二次。规则保存在 `rails/port/RULES.md` 中。

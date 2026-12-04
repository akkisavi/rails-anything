---
title: "規則"
description: "你修正過的行為，之後的每個部分都會遵守。"
---

# 規則

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

當你修正移植版的行為時，代理會立刻把它加成一條規則。之後的每個部分在撰寫程式碼之前都會先讀取這些規則，所以同樣的錯誤不會犯第二次。規則存放在 `rails/port/RULES.md`。

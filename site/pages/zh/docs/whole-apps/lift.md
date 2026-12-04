---
title: "提升与切换"
description: "在没有任何回退后移除代理，然后完成切换。"
---

# 提升与切换

当回退率为 0，且每个单元都通过 `gate` 时：

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

剩下的就是一个纯 Rails 应用。

## 提升之后

Rails 应用不再需要照搬原应用的结构。接下来可以做一轮重构（RESTful 资源、concern、form object，在原应用使用轮询的地方改用 Turbo Streams），每次只做一处改动，每次改动后回放都要通过。

## 切换

切换由你来决定。在原应用仍在开发期间，让 `app replay`、`bin/rails test` 和 `drift` 持续在 CI 中运行。对于只有你能完成的步骤（DNS、密钥、生产部署、下线原应用），Agent 会编写 `rails/port/cutover.sh`：一个交互式脚本，一次带你完成一个步骤，并在每一步都提供回退方案。

---
title: "Lift 與切換"
description: "在不再有任何回退時移除代理，然後進行切換。"
---

# Lift 與切換

當回退率為 0 且每個單元都通過 `gate` 時：

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

剩下的就是一個純 Rails 應用程式。

## Lift 之後

Rails 應用程式不必再照搬原版的結構。接下來可以進行一輪重構（RESTful resource、concern、form object，以及在原版使用輪詢的地方改用 Turbo Streams），一次改一處，每次修改後重播都要通過。

## 切換

切換時機由你決定。在原版仍持續開發的期間，請在 CI 中持續執行 `app replay`、`bin/rails test` 與 `drift`。對於只有你能做的步驟（DNS、機密資訊、正式環境部署、汰除原版），代理會寫出 `rails/port/cutover.sh`：一個互動式腳本，一次帶你走一個步驟，並在每一步都提供回復的方法。

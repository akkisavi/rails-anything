---
title: "工作循環"
description: "遷移如何推進：規劃、錄製、front door、移植、diff、gate、lift。"
---

# 工作循環

原版始終是唯一的標準答案。每個部分的遷移都會經過相同的步驟，而 `rails-anything go` 會告訴你（或你的代理）下一步是什麼。

1. **規劃**：`analyze` 會寫出 `rails/port/PLAN.md`，內含波次與決策。由你確認這些決策，結果會以 ADR 的形式寫進 `rails/port/DECISIONS.md`。
2. **錄製**：`app record` 擷取整個應用程式的回應；`record` 擷取單一函式的回傳值、拋出的例外與輸出。
3. **Front door**：`app front-door` 把 Rails 放在原版前面。所有 Rails 尚未接手的路由都會代理給原版，所以應用程式能持續運作。
4. **移植**：你的代理一次移植一個路由或單元：`bridge` 產生 Ruby 骨架，代理撰寫 Ruby 程式碼。
5. **驗證**：`diff`（單元）與 `app replay`（路由）會把移植版與錄製內容比對。
6. **Gate**：`gate` 通過時，該部分才算完成。
7. **Lift**：當不再有任何請求回退到原版時，`app lift` 會移除代理。

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

每次執行都會推進到下一個階段，並把下一個任務寫進 `rails/port/TASK.md`。第一次執行會進行分析，然後停下來等你做決策；`go` 會等到 `DECISIONS.md` 裡至少有一份 ADR 才繼續。

## 波次

`analyze` 會把工作依波次排序，從最低的開始，讓路由用到的 model 與 service 在它的 controller 之前就先變成 Ruby：

| 波次 | 移植的內容 |
|---|---|
| 1 | Model |
| 2 | 商業邏輯 |
| 3 | 路由與 controller |
| 4 | View |
| 5 | Job 與 mailer |
| 6 | Lift |

同一個波次中的單元彼此不相依，因此一個波次可以平行移植。

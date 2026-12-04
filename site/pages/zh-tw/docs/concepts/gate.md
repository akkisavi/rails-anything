---
title: "Gate"
description: "完成的定義就是 gate 通過。"
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## 單元 gate 會檢查什麼

- 該單元已錄製，而且錄製內容未被動過（修改過的 `cases.jsonl` 會失敗）；
- 錄製內容是最新的（原版有變動時，請重新錄製）；
- Ruby 語法正確，而且方法已定義；
- 沒有 `NotImplementedError` / `TODO` 這類 stub，也沒有 debugger 呼叫；
- 結果是計算出來的：把錄下的答案直接寫進程式碼會失敗；
- 移植版的行數最多是原版行數的 3 倍再加 50；
- 原版中的每個 `raise` / `throw` 都有錄製案例觸及（gate 指出缺少時，用 `record --inputs` 補一個）；
- 測試與斷言的數量絕不少於上一次 gate 通過時；
- rubocop 沒有任何警告；
- 每個錄製案例都一致。

每個失敗的檢查都會附上一個 `fix`：請先執行它。

## 在 CI 中

內建的 GitHub Action 會在每個 pull request 上執行 `gate`：詳見 [CI](/zh-tw/docs/reference/ci)。

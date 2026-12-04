---
title: "Diff、known diffs 與 drift"
description: "把錄製案例對 Ruby 移植版重播。"
---

# Diff、known diffs 與 drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` 會把每個錄製案例對 Ruby 移植版重播，結果必須是 **N/N**。它會把不一致的案例分組，並指出每一組最先出現差異的地方。不一致就代表行為有差異：要修的是移植版，絕不是錄製內容。

## 值是怎麼比對的

- 錯誤類別會跨語言對應：`ValueError` / `IllegalArgumentException` / `ArgumentException` -> `ArgumentError`；`KeyError` / `NoSuchElementException` -> `KeyError`；`IndexError` / `IndexOutOfBounds` -> `IndexError`；`ZeroDivisionError` / `ArithmeticException` -> `ZeroDivisionError`；單純的 `Error` / `RuntimeException` -> `RuntimeError`。
- 只有使用 `diff --messages` 時才會比對錯誤訊息。
- 數字會保留型別：`diff` 能分辨 `1` 與 `1.0`。

## 停滯

當移植版連續三次修改都沒有讓任何案例變成一致時，`diff` 會判定移植版**停滯**。這時請停止修改，把剩下的不一致案例拿給使用者看並詢問對方：他們可能知道缺少的是哪條規則。

## Known diffs

移植要保留原本的行為，連 bug 也一樣。已知的 bug 請照原樣移植；等 `gate` 通過之後，再用一個獨立的修改來修正它，並把它影響到的每個案例記在 `rails/port/known-diffs.jsonl`（`{"unit", "args", "actual", "reason"}`），而且要取得使用者的同意。

## Drift

```sh
rails-anything drift <repo>
```

原版還在持續變動嗎？`drift` 會用每個錄製的單元案例與 HTTP/CLI 案例重新執行原版，列出現在回應不同的項目，以及沒有任何案例錄到的路由。對每個發生 drift 的單元，重新執行 `record`，再執行 `diff`：新出現的不一致就是上游變動的部分。

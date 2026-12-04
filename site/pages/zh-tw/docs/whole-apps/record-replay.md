---
title: "錄製與重播"
description: "錄下每個 HTTP 請求的回應（包含副作用），再透過 Rails 重播。"
---

# 錄製與重播

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

啟動指令會讀取 `PORT`，或使用 `{port}`（若連接埠固定則用 `--port`）。不帶參數的 GET 路由會從程式碼中自動找出；其他的都來自 `inputs.jsonl`（每行一筆 `{"name", "method", "path", "headers", "body"}`）。

每個案例會儲存狀態碼、重新導向、JSON 與頁面文字。**每個 GET 都會執行兩次**：兩次執行之間會變動的值會變成 `[..]` 萬用字元。

## 副作用

忘了扣款或忘了寄收據的移植版必須失敗：

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` 會把應用程式自己的設定指向一個本機替身，由它記錄每一次呼叫：`http`、`smtp`、`smtp_host` 與 `smtp_port`。`--db-dump` 會在每個非 GET 請求之後執行，它輸出的資料列也是案例的一部分。重播時會為 Rails 應用程式設定相同的變數，Rails 應用程式也必須讀取它們。

## CLI 應用程式

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

在 `cli.jsonl` 中列出各次呼叫（`{"name", "args": [...], "stdin", "env"}`）。每次呼叫都會在儲存庫的拋棄式副本中執行兩次；結束代碼、stdout、stderr 以及它寫出的檔案就構成案例。

## 重播

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

頁面以可見文字比對，所以標記可以是全新的，但每個標題、標籤、價格與空狀態都必須仍然存在。JSON 必須完全一致。

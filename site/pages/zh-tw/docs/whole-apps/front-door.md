---
title: "Front door 與 wire"
description: "把 Rails 放在原版前面，再一次一個地把路由移過來。"
---

# Front door 與 wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` 會在 `rails/` 建立 Rails 應用程式、加入 daisyUI，並安裝一個小型 Rack middleware，把所有 Rails 尚未接手的請求代理給原版（`RAILS_ANYTHING_ORIGINAL_URL`）。

**回退率**是仍由原版回應的錄製案例所佔的比例。它只會往下降。

## Wire 一個路由

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

每個 HTTP 方法加路徑對應一個（前綴用 `ANY /admin/*`）。每個 wire 過的路由都有一個緊急開關：`RAILS_ANYTHING_UNIT_<NAME>=original` 會把它送回原版。

每個路由的做法：先移植它呼叫的單元、對應同一張資料表的 model，再移植 controller action，路徑、參數、狀態碼、重新導向與 JSON 結構都要相同，最後是 view。接著 wire 它，`app replay` 必須再次達到 100%，而且回退率要更低。

## CLI 工具

CLI 的 front door 是 `rails/bin/<name>`：用 `app wire <repo> <unit> --command <name>` wire 過的指令會在 Rails 中執行，其他所有呼叫則會 exec 原版。

## 狀態

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

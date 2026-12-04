---
title: "安裝"
description: "從 npm 安裝 rails-anything CLI。"
---

# 安裝

```sh
npm install -g rails-anything
```

這會安裝 `rails-anything` 指令，其中包含 CLI、MCP 伺服器（`rails-anything mcp`）以及代理 skill。

## 需求

- **Node.js**：用來執行 CLI。
- **Ruby 與 Rails 8**（7.2 也可以）：用於移植版。`rails-anything doctor` 會檢查這兩者。
- **原版本身的執行環境**：Python、Node、Go、JDK、.NET、PHP、Rust 或 Swift，看你的應用程式需要哪一種，因為錄製時會實際執行它。

接著把它註冊到你的代理：[設定你的代理](/zh-tw/docs/introduction/agents)。

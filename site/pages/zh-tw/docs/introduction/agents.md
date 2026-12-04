---
title: "設定你的代理"
description: "把 Rails Anything 的 skill 與 MCP 伺服器加到 Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Windsurf、GitHub Copilot 與 Cline。"
---

# 設定你的代理

```sh
rails-anything setup
```

`setup` 會把 skill 與 MCP 伺服器加到 **Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Windsurf、GitHub Copilot 與 Cline**。完成後請重新啟動代理，讓它載入這些設定。

## 其他 MCP 用戶端

自己啟動伺服器：

```sh
rails-anything mcp
```

它會把每個步驟都公開成一個工具，詳見 [MCP 工具](/zh-tw/docs/reference/mcp-tools)。

## 作為 Claude Code 外掛

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Skill 會做什麼

Skill 會針對各項決策（資料庫、驗證、等價標準、切換方式）仔細詢問你，並把結果寫成 ADR；它會在你選定的檢查點停下來，而且當連續三次嘗試都沒有讓任何案例變成一致時，也會停下來問你。你做的修正會變成規則，之後的每個部分都會遵守（`rails-anything rules --add`）。

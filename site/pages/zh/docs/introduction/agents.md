---
title: "配置你的 Agent"
description: "将 Rails Anything 的 skill 和 MCP 服务器添加到 Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Windsurf、GitHub Copilot 和 Cline。"
---

# 配置你的 Agent

```sh
rails-anything setup
```

`setup` 会把 skill 和 MCP 服务器添加到 **Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Windsurf、GitHub Copilot 和 Cline**。完成后重启 Agent，让它加载这些配置。

## 其他 MCP 客户端

自行运行服务器：

```sh
rails-anything mcp
```

它把每个步骤都暴露为一个工具，参见 [MCP 工具](/zh/docs/reference/mcp-tools)。

## 作为 Claude Code 插件

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## skill 做什么

skill 会就各项决策（数据库、认证、等价标准、切换方式）反复向你确认，并把结论记录为 ADR；它会在你选定的检查点停下，如果连续三次尝试都没有新增匹配的用例，也会停下来问你。你做出的纠正会成为规则，之后的每个部分都会遵守（`rails-anything rules --add`）。

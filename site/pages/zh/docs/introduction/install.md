---
title: "安装"
description: "从 npm 安装 rails-anything CLI。"
---

# 安装

```sh
npm install -g rails-anything
```

这会安装 `rails-anything` 命令：包括 CLI、MCP 服务器（`rails-anything mcp`）和 Agent skill。

## 环境要求

- **Node.js**：用于运行 CLI。
- **Ruby 和 Rails 8**（7.2 也可以）：用于移植后的应用。`rails-anything doctor` 会检查这两项。
- **原应用自身的运行时**：Python、Node、Go、JDK、.NET、PHP、Rust 或 Swift，取决于你的应用运行需要哪一个，因为录制时会运行原应用。

然后把它注册到你的 Agent：[配置你的 Agent](/zh/docs/introduction/agents)。

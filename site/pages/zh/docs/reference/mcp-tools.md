---
title: "MCP 工具"
description: "以 MCP 工具形式提供的迁移步骤。"
---

# MCP 工具

`rails-anything mcp` 会运行一个 MCP 服务器，提供与 CLI 相同的步骤：

`status`、`go`、`analyze`、`bridge`、`record`、`diff`、`gate`、`rules`、`app_record`、`app_replay`、`app_front_door`、`app_wire`、`app_status`、`app_lift`、`doctor`。

它还提供两个 prompt：`port_whole_app`（把整个应用迁移到 Rails + Hotwire + daisyUI）和 `port_unit`（移植一个函数并通过它的 gate）。

如果你的 Agent 中缺少这些 MCP 工具，用 CLI 也能完成同样的事。

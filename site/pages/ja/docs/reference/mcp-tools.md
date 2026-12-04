---
title: "MCP ツール"
description: "移行のステップを MCP ツールとして提供します。"
---

# MCP ツール

`rails-anything mcp` は、CLI と同じステップを持つ MCP サーバーを起動します。

`status`、`go`、`analyze`、`bridge`、`record`、`diff`、`gate`、`rules`、`app_record`、`app_replay`、
`app_front_door`、`app_wire`、`app_status`、`app_lift`、`doctor`。

さらに 2 つのプロンプトも提供します: `port_whole_app` (アプリ全体を Rails + Hotwire + daisyUI へ移行する)
と `port_unit` (関数 1 つを移植し、その gate を通過させる)。

エージェントで MCP ツールが使えない場合も、CLI で同じことができます。

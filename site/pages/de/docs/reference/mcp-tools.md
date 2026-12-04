---
title: "MCP-Tools"
description: "Die Schritte einer Migration als MCP-Tools."
---

# MCP-Tools

`rails-anything mcp` startet einen MCP-Server mit denselben Schritten wie die CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Außerdem bietet er zwei Prompts: `port_whole_app` (die ganze App nach Rails + Hotwire + daisyUI
migrieren) und `port_unit` (eine Funktion portieren und ihr Gate bestehen).

Wenn die MCP-Tools in deinem Agent fehlen, erledigt die CLI dasselbe.

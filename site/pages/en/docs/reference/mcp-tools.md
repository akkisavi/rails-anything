---
title: "MCP tools"
description: "The steps of a migration as MCP tools."
---

# MCP tools

`rails-anything mcp` runs an MCP server with the same steps as the CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

It also offers two prompts: `port_whole_app` (migrate the whole app to Rails + Hotwire + daisyUI)
and `port_unit` (port one function and pass its gate).

If the MCP tools are missing in your agent, the CLI does the same.

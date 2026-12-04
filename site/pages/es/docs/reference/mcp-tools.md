---
title: "Herramientas MCP"
description: "Los pasos de una migración como herramientas MCP."
---

# Herramientas MCP

`rails-anything mcp` ejecuta un servidor MCP con los mismos pasos que la CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

También ofrece dos prompts: `port_whole_app` (migra la app completa a Rails + Hotwire + daisyUI)
y `port_unit` (porta una función y pasa su gate).

Si las herramientas MCP no aparecen en tu agente, la CLI hace lo mismo.

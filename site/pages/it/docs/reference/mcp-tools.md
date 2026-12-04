---
title: "Tool MCP"
description: "I passi di una migrazione come tool MCP."
---

# Tool MCP

`rails-anything mcp` avvia un server MCP con gli stessi passi della CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Offre anche due prompt: `port_whole_app` (migra l'intera app a Rails + Hotwire + daisyUI)
e `port_unit` (porta una funzione e fai passare il suo gate).

Se nel tuo agente mancano i tool MCP, la CLI fa la stessa cosa.

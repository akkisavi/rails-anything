---
title: "MCP құралдары"
description: "Көшіру қадамдары MCP құралдары ретінде."
---

# MCP құралдары

`rails-anything mcp` CLI-дегі қадамдары бар MCP серверін іске қосады:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Ол сондай-ақ екі prompt ұсынады: `port_whole_app` (бүкіл қолданбаны Rails + Hotwire + daisyUI-ге көшіру) және `port_unit` (бір функцияны көшіріп, оның gate тексеруінен өту).

Агентіңізде MCP құралдары болмаса, CLI дәл осы жұмысты орындайды.

---
title: "Tool MCP"
description: "Langkah-langkah migrasi sebagai tool MCP."
---

# Tool MCP

`rails-anything mcp` menjalankan MCP server dengan langkah-langkah yang sama seperti CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Server ini juga menyediakan dua prompt: `port_whole_app` (memigrasikan seluruh aplikasi ke Rails +
Hotwire + daisyUI) dan `port_unit` (mem-port satu fungsi dan meloloskan gate-nya).

Jika tool MCP tidak tersedia di agent Anda, CLI bisa melakukan hal yang sama.

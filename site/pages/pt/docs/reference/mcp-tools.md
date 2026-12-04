---
title: "Ferramentas MCP"
description: "As etapas de uma migração como ferramentas MCP."
---

# Ferramentas MCP

O `rails-anything mcp` executa um servidor MCP com as mesmas etapas da CLI:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

Ele também oferece dois prompts: `port_whole_app` (migrar a aplicação inteira para Rails + Hotwire +
daisyUI) e `port_unit` (portar uma função e passar no gate dela).

Se as ferramentas MCP não aparecerem no seu agente, a CLI faz o mesmo.

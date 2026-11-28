---
title: "Installazione"
description: "Installa la CLI ruby-anything da npm."
---

# Installazione

```sh
npm install -g ruby-anything
```

Questo installa il comando `ruby-anything`: la CLI, il server MCP (`ruby-anything mcp`) e la
skill per l'agente.

## Requisiti

- **Node.js** per eseguire la CLI.
- **Ruby e Rails 8** (funziona anche la 7.2) per il port. `ruby-anything doctor` li controlla entrambi.
- **Il runtime dell'originale**: Python, Node, Go, un JDK, .NET, PHP, Rust o Swift, quello che
  serve alla tua app per girare, perché la registrazione la esegue.

Poi registralo nei tuoi agenti: [Configura il tuo agente](/it/docs/introduction/agents).

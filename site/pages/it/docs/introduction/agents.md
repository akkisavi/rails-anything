---
title: "Configura il tuo agente"
description: "Aggiungi la skill e il server MCP di Rails Anything a Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot e Cline."
---

# Configura il tuo agente

```sh
rails-anything setup
```

`setup` aggiunge la skill e il server MCP a **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot e
Cline**. Dopo, riavvia l'agente perché li carichi.

## Qualsiasi altro client MCP

Avvia tu il server:

```sh
rails-anything mcp
```

Espone ogni passo come tool; vedi [Tool MCP](/it/docs/reference/mcp-tools).

## Come plugin di Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Cosa fa la skill

La skill ti incalza sulle decisioni (database, auth, soglia di equivalenza, cut-over) e le mette
per iscritto come ADR, si ferma ai checkpoint che scegli e si ferma a chiederti quando tre
tentativi non portano nessun nuovo caso che coincide. Le correzioni che fai diventano regole che
ogni pezzo successivo rispetta (`rails-anything rules --add`).

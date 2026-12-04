---
title: "Configura tu agente"
description: "Añade la skill y el servidor MCP de Rails Anything a Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot y Cline."
---

# Configura tu agente

```sh
rails-anything setup
```

`setup` añade la skill y el servidor MCP a **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot y
Cline**. Después reinicia el agente para que los cargue.

## Cualquier otro cliente MCP

Ejecuta tú mismo el servidor:

```sh
rails-anything mcp
```

Expone cada paso como una herramienta; consulta [Herramientas MCP](/es/docs/reference/mcp-tools).

## Como plugin de Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Qué hace la skill

La skill te pregunta a fondo por las decisiones (base de datos, autenticación, nivel de equivalencia,
cut-over) y las deja por escrito como ADR, se detiene en los checkpoints que elijas y para a
preguntarte cuando tres intentos no consiguen ningún caso más que coincida. Las correcciones que
hagas se convierten en reglas que respetan todas las piezas posteriores
(`rails-anything rules --add`).

---
title: "Configure seu agente"
description: "Adicione a skill e o servidor MCP do Rails Anything ao Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot e Cline."
---

# Configure seu agente

```sh
rails-anything setup
```

O `setup` adiciona a skill e o servidor MCP ao **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot e
Cline**. Reinicie o agente em seguida para que ele os carregue.

## Qualquer outro cliente MCP

Execute o servidor você mesmo:

```sh
rails-anything mcp
```

Ele expõe cada etapa como uma ferramenta; veja [Ferramentas MCP](/pt/docs/reference/mcp-tools).

## Como plugin do Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## O que a skill faz

A skill questiona você sobre as decisões (banco de dados, autenticação, critério de equivalência,
cut-over) e as registra como ADRs, faz uma pausa nos checkpoints que você escolher e pergunta a você
quando três tentativas não fazem nenhum caso a mais bater. As correções que você faz viram regras
que todas as partes seguintes respeitam (`rails-anything rules --add`).

---
title: "Início rápido"
description: "Instale o Rails Anything, registre-o no seu agente de código e comece uma migração."
---

# Início rápido

## Deixe o agente fazer

Cole isto no Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ou Cline:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

O agente carrega a skill do Rails Anything, pergunta a você as decisões de que o port depende e faz
uma pausa nos checkpoints que você escolher.

## Ou faça você mesmo

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Atenção.** A gravação executa o código real do original. Trabalhe em uma cópia, com um banco
> de dados de teste (`--db-reset "<command>"`). Nunca aponte para dados de produção.

## O único comando: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Cada execução leva a migração para a próxima etapa e escreve `rails/port/TASK.md`. Faça o que ele
diz (ou deixe o agente fazer) e execute `go` de novo. Veja [O ciclo](/pt/docs/concepts/the-loop).

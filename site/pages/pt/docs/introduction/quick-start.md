---
title: "Início rápido"
description: "Instale o Ruby Anything, registre-o no seu agente de código e comece uma migração."
---

# Início rápido

## Deixe o agente fazer

Cole isto no Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot ou Cline:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

O agente carrega a skill do Ruby Anything, pergunta a você as decisões de que o port depende e faz
uma pausa nos checkpoints que você escolher.

## Ou faça você mesmo

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Atenção.** A gravação executa o código real do original. Trabalhe em uma cópia, com um banco
> de dados de teste (`--db-reset "<command>"`). Nunca aponte para dados de produção.

## O único comando: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Cada execução leva a migração para a próxima etapa e escreve `rails/port/TASK.md`. Faça o que ele
diz (ou deixe o agente fazer) e execute `go` de novo. Veja [O ciclo](/pt/docs/concepts/the-loop).

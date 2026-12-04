---
title: "Inicio rápido"
description: "Instala Rails Anything, regístralo en tu agente de código y empieza una migración."
---

# Inicio rápido

## Deja que lo haga tu agente

Pega esto en Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot u Cline:

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

El agente carga la skill de Rails Anything, te pregunta por las decisiones de las que depende el
port y se detiene en los checkpoints que elijas.

## O hazlo tú mismo

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Atención.** La grabación ejecuta el código real del original. Trabaja sobre una copia, con una
> base de datos de pruebas (`--db-reset "<command>"`). Nunca lo apuntes a datos de producción.

## El único comando: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Cada ejecución lleva la migración a su siguiente etapa y escribe `rails/port/TASK.md`. Haz lo que
indica (o deja que lo haga tu agente) y vuelve a ejecutar `go`. Consulta [El bucle](/es/docs/concepts/the-loop).

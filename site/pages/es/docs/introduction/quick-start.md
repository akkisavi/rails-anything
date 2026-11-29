---
title: "Inicio rápido"
description: "Instala Ruby Anything, regístralo en tu agente de código y empieza una migración."
---

# Inicio rápido

## Deja que lo haga tu agente

Pega esto en Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot u Cline:

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

El agente carga la skill de Ruby Anything, te pregunta por las decisiones de las que depende el
port y se detiene en los checkpoints que elijas.

## O hazlo tú mismo

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **Atención.** La grabación ejecuta el código real del original. Trabaja sobre una copia, con una
> base de datos de pruebas (`--db-reset "<command>"`). Nunca lo apuntes a datos de producción.

## El único comando: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

Cada ejecución lleva la migración a su siguiente etapa y escribe `rails/port/TASK.md`. Haz lo que
indica (o deja que lo haga tu agente) y vuelve a ejecutar `go`. Consulta [El bucle](/es/docs/concepts/the-loop).

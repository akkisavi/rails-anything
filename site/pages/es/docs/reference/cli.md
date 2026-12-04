---
title: "CLI"
description: "Todos los comandos de rails-anything."
---

# CLI

| Comando | Qué hace |
|---|---|
| `rails-anything go [-- <start command>]` | Lleva la migración a su siguiente etapa y escribe `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Dónde se detuvo la migración: etapa, siguiente paso, unidades abiertas (solo lectura; ejecútalo primero en una sesión nueva) |
| `rails-anything analyze <repo>` | Plan: rutas, plantillas, funciones por oleadas, dependencias, decisiones |
| `rails-anything bridge <repo> <unit>` | Esqueleto en Ruby de una función en `app/services` |
| `rails-anything record <repo> <unit>` | Graba la función original con casos límite, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Reproduce los casos contra el port en Ruby (tiene que dar N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Terminado significa que gate pasa |
| `rails-anything rules <repo> [--add "<rule>"]` | El comportamiento que corregiste, respetado por todas las piezas posteriores |
| `rails-anything drift <repo>` | ¿Ha cambiado el original desde que se grabó? |
| `rails-anything app record <repo> --http -- <start command>` | Graba el original completo por HTTP (`--effect-env`, `--db-dump` para los efectos secundarios) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Graba una herramienta de CLI |
| `rails-anything app front-door <repo>` | App Rails que hace de proxy de las rutas aún no portadas |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Pasa una ruta a Rails (`--command <name>` para una CLI) |
| `rails-anything app replay <repo>` | Reproduce cada caso HTTP a través de Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Tasa de fallback, rutas conectadas, unidades terminadas |
| `rails-anything app lift <repo>` | Elimina el proxy cuando ya nada recurre al original |
| `rails-anything setup \| doctor \| mcp` | Instala para los agentes, comprueba los runtimes, servidor MCP |

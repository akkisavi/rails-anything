---
title: "CLI"
description: "Todos os comandos do rails-anything."
---

# CLI

| Comando | O que faz |
|---|---|
| `rails-anything go [-- <start command>]` | Leva a migração para a próxima etapa e escreve `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Onde a migração parou: etapa, próximo passo, unidades em aberto (somente leitura; execute primeiro em uma nova sessão) |
| `rails-anything analyze <repo>` | Plano: rotas, templates, funções em ondas, dependências, decisões |
| `rails-anything bridge <repo> <unit>` | Esqueleto em Ruby de uma função em `app/services` |
| `rails-anything record <repo> <unit>` | Grava a função original em casos extremos, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Reproduz os casos contra o port em Ruby (precisa ser N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Pronto significa que o gate passa |
| `rails-anything rules <repo> [--add "<rule>"]` | Comportamento que você corrigiu, mantido por todas as partes seguintes |
| `rails-anything drift <repo>` | O original mudou desde que foi gravado? |
| `rails-anything app record <repo> --http -- <start command>` | Grava o original inteiro via HTTP (`--effect-env`, `--db-dump` para efeitos colaterais) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Grava uma ferramenta de CLI |
| `rails-anything app front-door <repo>` | Aplicação Rails que faz proxy das rotas ainda não portadas |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Passa uma rota para o Rails (`--command <name>` para uma CLI) |
| `rails-anything app replay <repo>` | Reproduz cada caso HTTP pelo Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Taxa de fallback, rotas conectadas, unidades prontas |
| `rails-anything app lift <repo>` | Remove o proxy quando nada mais cai para o original |
| `rails-anything setup \| doctor \| mcp` | Instalar para os agentes, verificar runtimes, servidor MCP |

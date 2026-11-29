---
title: "CLI"
description: "Todos os comandos do ruby-anything."
---

# CLI

| Comando | O que faz |
|---|---|
| `ruby-anything go [-- <start command>]` | Leva a migração para a próxima etapa e escreve `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Onde a migração parou: etapa, próximo passo, unidades em aberto (somente leitura; execute primeiro em uma nova sessão) |
| `ruby-anything analyze <repo>` | Plano: rotas, templates, funções em ondas, dependências, decisões |
| `ruby-anything bridge <repo> <unit>` | Esqueleto em Ruby de uma função em `app/services` |
| `ruby-anything record <repo> <unit>` | Grava a função original em casos extremos, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Reproduz os casos contra o port em Ruby (precisa ser N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Pronto significa que o gate passa |
| `ruby-anything rules <repo> [--add "<rule>"]` | Comportamento que você corrigiu, mantido por todas as partes seguintes |
| `ruby-anything drift <repo>` | O original mudou desde que foi gravado? |
| `ruby-anything app record <repo> --http -- <start command>` | Grava o original inteiro via HTTP (`--effect-env`, `--db-dump` para efeitos colaterais) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Grava uma ferramenta de CLI |
| `ruby-anything app front-door <repo>` | Aplicação Rails que faz proxy das rotas ainda não portadas |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Passa uma rota para o Rails (`--command <name>` para uma CLI) |
| `ruby-anything app replay <repo>` | Reproduz cada caso HTTP pelo Rails (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Taxa de fallback, rotas conectadas, unidades prontas |
| `ruby-anything app lift <repo>` | Remove o proxy quando nada mais cai para o original |
| `ruby-anything setup \| doctor \| mcp` | Instalar para os agentes, verificar runtimes, servidor MCP |

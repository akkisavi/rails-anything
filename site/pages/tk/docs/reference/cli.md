---
title: "CLI"
description: "Ähli rails-anything buýruklary."
---

# CLI

| Buýruk | Näme edýär |
|---|---|
| `rails-anything go [-- <start command>]` | Migrasiýany indiki tapgyra geçirýär we `rails/port/TASK.md` ýazýar |
| `rails-anything status [<repo>] [--json]` | Göçürme nirede durdy: tapgyr, indiki ädim, açyk birlikler (diňe okaýar; täze sessiýada ilki işlediň) |
| `rails-anything analyze <repo>` | Meýilnama: route'lar, şablonlar, tolkunlardaky funksiýalar, baglanyşyklar, kararlar |
| `rails-anything bridge <repo> <unit>` | `app/services` içinde bir funksiýa üçin Ruby skeleti |
| `rails-anything record <repo> <unit>` | Asyl funksiýany çäk ýagdaýlarynda ýazýar, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Ýagdaýlary Ruby portunda gaýtadan işledýär (N/N bolmaly) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Tamamlanmak gate geçmegi aňladýar |
| `rails-anything rules <repo> [--add "<rule>"]` | Siziň düzedip, indiki ähli böleklerde saklanýan özüni alyp baryş |
| `rails-anything drift <repo>` | Asyl programma ýazga alnandan bäri üýtgedimi? |
| `rails-anything app record <repo> --http -- <start command>` | Tutuş asyl programmany HTTP arkaly ýazga alýar (gapdal täsirler üçin `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI guralyny ýazga alýar |
| `rails-anything app front-door <repo>` | Heniz geçirilmedik route'lary proksileýän Rails programmasy |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Route-y Rails-e berýär (CLI üçin `--command <name>`) |
| `rails-anything app replay <repo>` | Her HTTP ýagdaýyny Rails arkaly gaýtadan işledýär (`--original`, `--case`) |
| `rails-anything app status <repo>` | Gaýdyş paýy, birikdirilen route'lar, tamamlanan unit'ler |
| `rails-anything app lift <repo>` | Hiç zat yza gaýtman soň proksini aýyrýar |
| `rails-anything setup \| doctor \| mcp` | Agentler üçin gurnamak, runtime'lary barlamak, MCP serweri |

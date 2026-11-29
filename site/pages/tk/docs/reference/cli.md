---
title: "CLI"
description: "Ähli ruby-anything buýruklary."
---

# CLI

| Buýruk | Näme edýär |
|---|---|
| `ruby-anything go [-- <start command>]` | Migrasiýany indiki tapgyra geçirýär we `rails/port/TASK.md` ýazýar |
| `ruby-anything status [<repo>] [--json]` | Göçürme nirede durdy: tapgyr, indiki ädim, açyk birlikler (diňe okaýar; täze sessiýada ilki işlediň) |
| `ruby-anything analyze <repo>` | Meýilnama: route'lar, şablonlar, tolkunlardaky funksiýalar, baglanyşyklar, kararlar |
| `ruby-anything bridge <repo> <unit>` | `app/services` içinde bir funksiýa üçin Ruby skeleti |
| `ruby-anything record <repo> <unit>` | Asyl funksiýany çäk ýagdaýlarynda ýazýar, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Ýagdaýlary Ruby portunda gaýtadan işledýär (N/N bolmaly) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Tamamlanmak gate geçmegi aňladýar |
| `ruby-anything rules <repo> [--add "<rule>"]` | Siziň düzedip, indiki ähli böleklerde saklanýan özüni alyp baryş |
| `ruby-anything drift <repo>` | Asyl programma ýazga alnandan bäri üýtgedimi? |
| `ruby-anything app record <repo> --http -- <start command>` | Tutuş asyl programmany HTTP arkaly ýazga alýar (gapdal täsirler üçin `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI guralyny ýazga alýar |
| `ruby-anything app front-door <repo>` | Heniz geçirilmedik route'lary proksileýän Rails programmasy |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Route-y Rails-e berýär (CLI üçin `--command <name>`) |
| `ruby-anything app replay <repo>` | Her HTTP ýagdaýyny Rails arkaly gaýtadan işledýär (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Gaýdyş paýy, birikdirilen route'lar, tamamlanan unit'ler |
| `ruby-anything app lift <repo>` | Hiç zat yza gaýtman soň proksini aýyrýar |
| `ruby-anything setup \| doctor \| mcp` | Agentler üçin gurnamak, runtime'lary barlamak, MCP serweri |

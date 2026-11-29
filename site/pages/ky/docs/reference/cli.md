---
title: "CLI"
description: "ruby-anything программасынын бардык буйруктары."
---

# CLI

| Буйрук | Эмне кылат |
|---|---|
| `ruby-anything go [-- <start command>]` | Миграцияны кийинки баскычка өткөрүп, `rails/port/TASK.md` жазат |
| `ruby-anything status [<repo>] [--json]` | Көчүрүү кайда токтоду: этап, кийинки кадам, ачык бирдиктер (окуу гана; жаңы сессияда биринчи иштетиңиз) |
| `ruby-anything analyze <repo>` | План: маршруттар, шаблондор, толкундардагы функциялар, көз карандылыктар, чечимдер |
| `ruby-anything bridge <repo> <unit>` | `app/services` ичинде бир функция үчүн Ruby негизи |
| `ruby-anything record <repo> <unit>` | Түп нуска функциясын чекки учурларда жазуу: `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Учурларды Ruby портуна каршы кайра ойнотуу (N/N болушу керек) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Аяктады деген gate өттү деген сөз |
| `ruby-anything rules <repo> [--add "<rule>"]` | Сиз оңдогон жүрүм-турум кийинки бардык бөлүктөрдө сакталат |
| `ruby-anything drift <repo>` | Түп нуска жазылгандан бери өзгөрдүбү? |
| `ruby-anything app record <repo> --http -- <start command>` | Бүт түп нусканы HTTP аркылуу жазуу (терс таасирлер үчүн `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI куралын жазуу |
| `ruby-anything app front-door <repo>` | Көчүрүлө элек маршруттарды прокси кылган Rails тиркемеси |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Маршрутту Railsке өткөрүү (CLI үчүн `--command <name>`) |
| `ruby-anything app replay <repo>` | Ар бир HTTP учурун Rails аркылуу кайра ойнотуу (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback көрсөткүчү, туташкан маршруттар, бүткөн юниттер |
| `ruby-anything app lift <repo>` | Кайра жөнөтүү калбай калганда проксини алып салуу |
| `ruby-anything setup \| doctor \| mcp` | Агенттерге орнотуу, чөйрөлөрдү текшерүү, MCP сервери |

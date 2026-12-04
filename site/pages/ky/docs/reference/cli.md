---
title: "CLI"
description: "rails-anything программасынын бардык буйруктары."
---

# CLI

| Буйрук | Эмне кылат |
|---|---|
| `rails-anything go [-- <start command>]` | Миграцияны кийинки баскычка өткөрүп, `rails/port/TASK.md` жазат |
| `rails-anything status [<repo>] [--json]` | Көчүрүү кайда токтоду: этап, кийинки кадам, ачык бирдиктер (окуу гана; жаңы сессияда биринчи иштетиңиз) |
| `rails-anything analyze <repo>` | План: маршруттар, шаблондор, толкундардагы функциялар, көз карандылыктар, чечимдер |
| `rails-anything bridge <repo> <unit>` | `app/services` ичинде бир функция үчүн Ruby негизи |
| `rails-anything record <repo> <unit>` | Түп нуска функциясын чекки учурларда жазуу: `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Учурларды Ruby портуна каршы кайра ойнотуу (N/N болушу керек) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Аяктады деген gate өттү деген сөз |
| `rails-anything rules <repo> [--add "<rule>"]` | Сиз оңдогон жүрүм-турум кийинки бардык бөлүктөрдө сакталат |
| `rails-anything drift <repo>` | Түп нуска жазылгандан бери өзгөрдүбү? |
| `rails-anything app record <repo> --http -- <start command>` | Бүт түп нусканы HTTP аркылуу жазуу (терс таасирлер үчүн `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI куралын жазуу |
| `rails-anything app front-door <repo>` | Көчүрүлө элек маршруттарды прокси кылган Rails тиркемеси |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Маршрутту Railsке өткөрүү (CLI үчүн `--command <name>`) |
| `rails-anything app replay <repo>` | Ар бир HTTP учурун Rails аркылуу кайра ойнотуу (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback көрсөткүчү, туташкан маршруттар, бүткөн юниттер |
| `rails-anything app lift <repo>` | Кайра жөнөтүү калбай калганда проксини алып салуу |
| `rails-anything setup \| doctor \| mcp` | Агенттерге орнотуу, чөйрөлөрдү текшерүү, MCP сервери |

---
title: "CLI"
description: "Bütün ruby-anything əmrləri."
---

# CLI

| Əmr | Nə edir |
|---|---|
| `ruby-anything go [-- <start command>]` | Köçürməni növbəti mərhələyə keçirir və `rails/port/TASK.md` yazır |
| `ruby-anything status [<repo>] [--json]` | Miqrasiyanın harada dayandığı: mərhələ, növbəti addım, açıq vahidlər (yalnız oxuyur; yeni sessiyada əvvəlcə işə salın) |
| `ruby-anything analyze <repo>` | Plan: marşrutlar, şablonlar, dalğalardakı funksiyalar, asılılıqlar, qərarlar |
| `ruby-anything bridge <repo> <unit>` | Bir funksiya üçün `app/services` daxilində Ruby skeleti |
| `ruby-anything record <repo> <unit>` | Orijinal funksiyanı sərhəd hallarında qeydə alır, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Halları Ruby köçürməsinə qarşı təkrar icra edir (N/N olmalıdır) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Hazır olmaq gate-dən keçmək deməkdir |
| `ruby-anything rules <repo> [--add "<rule>"]` | Düzəltdiyiniz davranış, bütün sonrakı hissələrdə saxlanılır |
| `ruby-anything drift <repo>` | Orijinal qeydə alındıqdan sonra dəyişibmi? |
| `ruby-anything app record <repo> --http -- <start command>` | Bütün orijinalı HTTP üzərindən qeydə alır (yan təsirlər üçün `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI alətini qeydə alır |
| `ruby-anything app front-door <repo>` | Hələ köçürülməmiş marşrutları yönləndirən Rails tətbiqi |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Marşrutu Rails-ə verir (CLI üçün `--command <name>`) |
| `ruby-anything app replay <repo>` | Hər HTTP halını Rails vasitəsilə təkrar icra edir (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback payı, wire edilmiş marşrutlar, tamamlanmış unit-lər |
| `ruby-anything app lift <repo>` | Heç nə orijinala yönləndirilmədikdə proksini silir |
| `ruby-anything setup \| doctor \| mcp` | Agentlər üçün quraşdırma, işləmə mühitlərinin yoxlanması, MCP serveri |

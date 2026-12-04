---
title: "CLI"
description: "Bütün rails-anything əmrləri."
---

# CLI

| Əmr | Nə edir |
|---|---|
| `rails-anything go [-- <start command>]` | Köçürməni növbəti mərhələyə keçirir və `rails/port/TASK.md` yazır |
| `rails-anything status [<repo>] [--json]` | Miqrasiyanın harada dayandığı: mərhələ, növbəti addım, açıq vahidlər (yalnız oxuyur; yeni sessiyada əvvəlcə işə salın) |
| `rails-anything analyze <repo>` | Plan: marşrutlar, şablonlar, dalğalardakı funksiyalar, asılılıqlar, qərarlar |
| `rails-anything bridge <repo> <unit>` | Bir funksiya üçün `app/services` daxilində Ruby skeleti |
| `rails-anything record <repo> <unit>` | Orijinal funksiyanı sərhəd hallarında qeydə alır, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Halları Ruby köçürməsinə qarşı təkrar icra edir (N/N olmalıdır) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Hazır olmaq gate-dən keçmək deməkdir |
| `rails-anything rules <repo> [--add "<rule>"]` | Düzəltdiyiniz davranış, bütün sonrakı hissələrdə saxlanılır |
| `rails-anything drift <repo>` | Orijinal qeydə alındıqdan sonra dəyişibmi? |
| `rails-anything app record <repo> --http -- <start command>` | Bütün orijinalı HTTP üzərindən qeydə alır (yan təsirlər üçün `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI alətini qeydə alır |
| `rails-anything app front-door <repo>` | Hələ köçürülməmiş marşrutları yönləndirən Rails tətbiqi |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Marşrutu Rails-ə verir (CLI üçün `--command <name>`) |
| `rails-anything app replay <repo>` | Hər HTTP halını Rails vasitəsilə təkrar icra edir (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback payı, wire edilmiş marşrutlar, tamamlanmış unit-lər |
| `rails-anything app lift <repo>` | Heç nə orijinala yönləndirilmədikdə proksini silir |
| `rails-anything setup \| doctor \| mcp` | Agentlər üçün quraşdırma, işləmə mühitlərinin yoxlanması, MCP serveri |

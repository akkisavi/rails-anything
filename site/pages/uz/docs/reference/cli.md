---
title: "CLI"
description: "Barcha rails-anything buyruqlari."
---

# CLI

| Buyruq | Vazifasi |
|---|---|
| `rails-anything go [-- <start command>]` | Migratsiyani keyingi bosqichga o'tkazib, `rails/port/TASK.md` yozish |
| `rails-anything status [<repo>] [--json]` | Migratsiya qayerda to'xtagani: bosqich, keyingi qadam, ochiq birliklar (faqat o'qiydi; yangi sessiyada birinchi ishga tushiring) |
| `rails-anything analyze <repo>` | Reja: route, shablon, to'lqinlardagi funksiyalar, bog'liqliklar, qarorlar |
| `rails-anything bridge <repo> <unit>` | `app/services` ichida bitta funksiya uchun Ruby skeleti |
| `rails-anything record <repo> <unit>` | Asl funksiyani chekka holatlar, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` bilan yozish |
| `rails-anything diff <repo> <unit>` | Holatlarni Ruby portida qayta ijro etish (N/N bo'lishi kerak) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Tugallangan degani gate'dan o'tgan degani |
| `rails-anything rules <repo> [--add "<rule>"]` | Siz tuzatgan va keyingi barcha qismlarda saqlanadigan xatti-harakat |
| `rails-anything drift <repo>` | Asl loyiha yozib olingandan beri o'zgarganmi? |
| `rails-anything app record <repo> --http -- <start command>` | Butun asl ilovani HTTP orqali yozish (yon ta'sirlar uchun `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI vositasini yozib olish |
| `rails-anything app front-door <repo>` | Hali ko'chirilmagan route'larni proksilaydigan Rails ilovasi |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Route'ni Rails'ga berish (CLI uchun `--command <name>`) |
| `rails-anything app replay <repo>` | Har bir HTTP holatini Rails orqali qayta ijro etish (`--original`, `--case`) |
| `rails-anything app status <repo>` | Qaytish ulushi, ulangan route'lar, tugallangan unit'lar |
| `rails-anything app lift <repo>` | Hech narsa asl ilovaga qaytmagach, proksini olib tashlash |
| `rails-anything setup \| doctor \| mcp` | Agentlar uchun o'rnatish, runtime'larni tekshirish, MCP serveri |

---
title: "CLI"
description: "Barcha ruby-anything buyruqlari."
---

# CLI

| Buyruq | Vazifasi |
|---|---|
| `ruby-anything go [-- <start command>]` | Migratsiyani keyingi bosqichga o'tkazib, `rails/port/TASK.md` yozish |
| `ruby-anything status [<repo>] [--json]` | Migratsiya qayerda to'xtagani: bosqich, keyingi qadam, ochiq birliklar (faqat o'qiydi; yangi sessiyada birinchi ishga tushiring) |
| `ruby-anything analyze <repo>` | Reja: route, shablon, to'lqinlardagi funksiyalar, bog'liqliklar, qarorlar |
| `ruby-anything bridge <repo> <unit>` | `app/services` ichida bitta funksiya uchun Ruby skeleti |
| `ruby-anything record <repo> <unit>` | Asl funksiyani chekka holatlar, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` bilan yozish |
| `ruby-anything diff <repo> <unit>` | Holatlarni Ruby portida qayta ijro etish (N/N bo'lishi kerak) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Tugallangan degani gate'dan o'tgan degani |
| `ruby-anything rules <repo> [--add "<rule>"]` | Siz tuzatgan va keyingi barcha qismlarda saqlanadigan xatti-harakat |
| `ruby-anything drift <repo>` | Asl loyiha yozib olingandan beri o'zgarganmi? |
| `ruby-anything app record <repo> --http -- <start command>` | Butun asl ilovani HTTP orqali yozish (yon ta'sirlar uchun `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI vositasini yozib olish |
| `ruby-anything app front-door <repo>` | Hali ko'chirilmagan route'larni proksilaydigan Rails ilovasi |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Route'ni Rails'ga berish (CLI uchun `--command <name>`) |
| `ruby-anything app replay <repo>` | Har bir HTTP holatini Rails orqali qayta ijro etish (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Qaytish ulushi, ulangan route'lar, tugallangan unit'lar |
| `ruby-anything app lift <repo>` | Hech narsa asl ilovaga qaytmagach, proksini olib tashlash |
| `ruby-anything setup \| doctor \| mcp` | Agentlar uchun o'rnatish, runtime'larni tekshirish, MCP serveri |

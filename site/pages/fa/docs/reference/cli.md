---
title: "CLI"
description: "همهٔ دستورهای rails-anything."
---

# CLI

| دستور | چه کاری انجام می‌دهد |
|---|---|
| `rails-anything go [-- <start command>]` | مهاجرت را به مرحلهٔ بعد می‌برد و `rails/port/TASK.md` را می‌نویسد |
| `rails-anything status [<repo>] [--json]` | مهاجرت کجا متوقف شده است: مرحله، گام بعدی، واحدهای باز (فقط خواندنی؛ در جلسهٔ جدید اول آن را اجرا کنید) |
| `rails-anything analyze <repo>` | برنامه: routeها، templateها، functionها در waveها، وابستگی‌ها، تصمیم‌ها |
| `rails-anything bridge <repo> <unit>` | اسکلت Ruby برای یک function در `app/services` |
| `rails-anything record <repo> <unit>` | ضبط function اصلی روی edge caseها، `--inputs`، `--from-tests -- <test cmd>`، `--pin-clock` |
| `rails-anything diff <repo> <unit>` | بازپخش caseها روی پورت Ruby (باید N/N باشد) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | تمام‌شده یعنی gate پاس شود |
| `rails-anything rules <repo> [--add "<rule>"]` | رفتاری که اصلاح کرده‌اید و همهٔ تکه‌های بعدی رعایتش می‌کنند |
| `rails-anything drift <repo>` | آیا نسخهٔ اصلی از زمان ضبط تغییر کرده است؟ |
| `rails-anything app record <repo> --http -- <start command>` | ضبط کل نسخهٔ اصلی از طریق HTTP (`--effect-env`، `--db-dump` برای side effectها) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | ضبط یک ابزار CLI |
| `rails-anything app front-door <repo>` | اپ Rails که routeهای هنوز پورت‌نشده را proxy می‌کند |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | سپردن یک route به Rails (`--command <name>` برای یک CLI) |
| `rails-anything app replay <repo>` | بازپخش همهٔ caseهای HTTP از طریق Rails (`--original`، `--case`) |
| `rails-anything app status <repo>` | نرخ fallback، routeهای wire‌شده، unitهای تمام‌شده |
| `rails-anything app lift <repo>` | حذف پروکسی وقتی دیگر هیچ چیز fallback نمی‌شود |
| `rails-anything setup \| doctor \| mcp` | نصب برای ایجنت‌ها، بررسی runtimeها، سرور MCP |

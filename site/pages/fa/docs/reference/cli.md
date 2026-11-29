---
title: "CLI"
description: "همهٔ دستورهای ruby-anything."
---

# CLI

| دستور | چه کاری انجام می‌دهد |
|---|---|
| `ruby-anything go [-- <start command>]` | مهاجرت را به مرحلهٔ بعد می‌برد و `rails/port/TASK.md` را می‌نویسد |
| `ruby-anything status [<repo>] [--json]` | مهاجرت کجا متوقف شده است: مرحله، گام بعدی، واحدهای باز (فقط خواندنی؛ در جلسهٔ جدید اول آن را اجرا کنید) |
| `ruby-anything analyze <repo>` | برنامه: routeها، templateها، functionها در waveها، وابستگی‌ها، تصمیم‌ها |
| `ruby-anything bridge <repo> <unit>` | اسکلت Ruby برای یک function در `app/services` |
| `ruby-anything record <repo> <unit>` | ضبط function اصلی روی edge caseها، `--inputs`، `--from-tests -- <test cmd>`، `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | بازپخش caseها روی پورت Ruby (باید N/N باشد) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | تمام‌شده یعنی gate پاس شود |
| `ruby-anything rules <repo> [--add "<rule>"]` | رفتاری که اصلاح کرده‌اید و همهٔ تکه‌های بعدی رعایتش می‌کنند |
| `ruby-anything drift <repo>` | آیا نسخهٔ اصلی از زمان ضبط تغییر کرده است؟ |
| `ruby-anything app record <repo> --http -- <start command>` | ضبط کل نسخهٔ اصلی از طریق HTTP (`--effect-env`، `--db-dump` برای side effectها) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | ضبط یک ابزار CLI |
| `ruby-anything app front-door <repo>` | اپ Rails که routeهای هنوز پورت‌نشده را proxy می‌کند |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | سپردن یک route به Rails (`--command <name>` برای یک CLI) |
| `ruby-anything app replay <repo>` | بازپخش همهٔ caseهای HTTP از طریق Rails (`--original`، `--case`) |
| `ruby-anything app status <repo>` | نرخ fallback، routeهای wire‌شده، unitهای تمام‌شده |
| `ruby-anything app lift <repo>` | حذف پروکسی وقتی دیگر هیچ چیز fallback نمی‌شود |
| `ruby-anything setup \| doctor \| mcp` | نصب برای ایجنت‌ها، بررسی runtimeها، سرور MCP |

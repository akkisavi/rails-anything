---
title: "ضبط و بازپخش"
description: "ضبط پاسخ هر درخواست HTTP، همراه با side effectها، و بازپخش آن از طریق Rails."
---

# ضبط و بازپخش

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

دستور شروع `PORT` را می‌خواند یا از `{port}` استفاده می‌کند (`--port` اگر ثابت باشد). routeهای GET بدون
پارامتر از روی کد کشف می‌شوند؛ بقیه از `inputs.jsonl` می‌آیند
(`{"name", "method", "path", "headers", "body"}` در هر خط).

هر case شامل status، redirectها، JSON و متن صفحه است. **هر GET دو بار اجرا می‌شود**: مقدارهایی که
بین دو اجرا تغییر می‌کنند به wildcardهای `[..]` تبدیل می‌شوند.

## Side effectها

پورتی که فراموش کند کارت را شارژ کند یا رسید را بفرستد باید شکست بخورد:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` تنظیمات خود اپ را به یک جایگزین محلی هدایت می‌کند که هر
فراخوانی را ضبط می‌کند: `http`، `smtp`، `smtp_host` و `smtp_port`. `--db-dump` بعد از هر درخواست غیر GET اجرا می‌شود،
و ردیف‌های آن بخشی از case هستند. بازپخش همین متغیرها را برای اپ Rails تنظیم می‌کند، که باید
آن‌ها را بخواند.

## اپ‌های CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

فراخوانی‌ها را در `cli.jsonl` فهرست کنید (`{"name", "args": [...], "stdin", "env"}`). هر کدام دو بار در یک
کپی دورریختنی از مخزن اجرا می‌شود؛ exit code، stdout، stderr و فایل‌هایی که می‌نویسد case را تشکیل می‌دهند.

## بازپخش

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

صفحه‌ها با متن قابل‌مشاهده مقایسه می‌شوند، پس markup جدید است اما هر heading، label، قیمت و
حالت خالی باید همچنان وجود داشته باشد. JSON باید دقیقاً یکسان باشد.

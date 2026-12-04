---
title: "Record"
description: "ضبط آنچه function اصلی برمی‌گرداند، raise می‌کند و چاپ می‌کند."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` نسخهٔ اصلی را روی ورودی‌های تولیدشده و داده‌شده اجرا می‌کند و آنچه هر فراخوانی برمی‌گرداند،
raise می‌کند و چاپ می‌کند را در `rails/port/cases/*.jsonl` ذخیره می‌کند. این caseها همان spec‌ای هستند که پورت باید با آن یکسان باشد.

## تست‌های شما به case تبدیل می‌شوند

`--from-tests -- <test command>` مجموعهٔ تست خود نسخهٔ اصلی را با function ابزارگذاری‌شده (instrumented) اجرا می‌کند
(Python، TypeScript، JavaScript)، و هر فراخوانی متمایزی که انجام می‌دهد در کنار caseهای
تولیدشده به یک case تبدیل می‌شود (`--no-generate` برای اینکه فقط همین‌ها باشند). فایل منبع بعد از آن بایت‌به‌بایت
بازگردانده می‌شود، حتی بعد از crash.

## ساعت

وقتی function ساعت را می‌خواند (`datetime.now`، `Date.now`، `time.time`، `date.today`)، با
`--pin-clock` ضبط کنید. در این حالت نسخهٔ اصلی زمان 2026-01-01T00:00:00Z را می‌بیند، و `diff` پورت را با
`Time.now`، `Date.today` و `DateTime.now` منجمدشده در همان لحظه اجرا می‌کند.

اعداد تصادفی بین زبان‌ها نمی‌توانند یکسان باشند: به‌جای آن، مقدار تصادفی را به یک آرگومان تبدیل کنید (یا یک
generator تزریق کنید).

---
title: "Diff، known diffها و drift"
description: "بازپخش caseهای ضبط‌شده روی پورت Ruby."
---

# Diff، known diffها و drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` همهٔ caseهای ضبط‌شده را روی پورت Ruby بازپخش می‌کند. نتیجه باید **N/N** باشد. ناهمخوانی‌ها را
گروه‌بندی می‌کند و نشان می‌دهد هر کدام اولین بار کجا متفاوت شده است. هر ناهمخوانی یک تفاوت رفتاری است: پورت را درست کنید،
هرگز ضبط را.

## مقدارها چطور مقایسه می‌شوند

- خانواده‌های خطا بین زبان‌ها نگاشت می‌شوند: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`؛ `KeyError` / `NoSuchElementException` -> `KeyError`؛
  `IndexError` / `IndexOutOfBounds` -> `IndexError`؛ `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`؛ `Error` / `RuntimeException` ساده -> `RuntimeError`.
- پیام‌ها فقط با `diff --messages` مقایسه می‌شوند.
- اعداد نوعشان را حفظ می‌کنند: `diff` بین `1` و `1.0` فرق می‌گذارد.

## Stalled

وقتی سه تغییر پیاپی در پورت هیچ case یکسانی اضافه نکنند، `diff` اعلام می‌کند پورت
**stalled** (متوقف) شده است. ویرایش را متوقف کنید، ناهمخوانی‌های باقی‌مانده را به کاربر نشان دهید و بپرسید: شاید او
قاعده‌ای را که کم است بداند.

## Known diffها

پورت رفتار را حفظ می‌کند، باگ‌ها هم جزوش هستند. یک باگ شناخته‌شده را همان‌طور که هست پورت کنید؛ بعد از پاس شدن
`gate` آن را در یک تغییر جداگانه درست کنید، با ثبت هر caseی که تغییر می‌دهد در `rails/port/known-diffs.jsonl`
(`{"unit", "args", "actual", "reason"}`) و تأیید کاربر.

## Drift

```sh
rails-anything drift <repo>
```

نسخهٔ اصلی همچنان تغییر می‌کند؟ `drift` نسخهٔ اصلی را روی همهٔ caseهای ضبط‌شدهٔ unitها و caseهای HTTP/CLI
دوباره اجرا می‌کند و آنچه را حالا پاسخ متفاوتی می‌دهد فهرست می‌کند، به‌علاوهٔ routeهایی که هیچ caseی ضبطشان نکرده است. برای هر unit دچار drift،
دوباره `record` و سپس `diff` را اجرا کنید: ناهمخوانی‌های جدید همان چیزهایی‌اند که در upstream تغییر کرده‌اند.

---
title: "Gate"
description: "تمام‌شده یعنی gate پاس شود."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## gate یک unit چه چیزهایی را بررسی می‌کند

- unit ضبط شده باشد و ضبط دست‌نخورده باشد (یک `cases.jsonl` ویرایش‌شده رد می‌شود)؛
- ضبط تازه باشد (اگر نسخهٔ اصلی تغییر کرده: دوباره ضبط کنید)؛
- سینتکس Ruby معتبر باشد و متد تعریف شده باشد؛
- هیچ stub از نوع `NotImplementedError` / `TODO` و هیچ فراخوانی debugger وجود نداشته باشد؛
- نتیجه‌ها محاسبه شوند: پاسخ‌های ضبط‌شده‌ای که مستقیم در کد نوشته شده باشند رد می‌شوند؛
- پورت حداکثر 3 برابر تعداد خطوط نسخهٔ اصلی به‌علاوهٔ 50 باشد؛
- هر `raise` / `throw` در نسخهٔ اصلی توسط یک case ضبط‌شده پوشش داده شود (وقتی gate نامش را می‌برد، با
  `record --inputs` یکی اضافه کنید)؛
- تعداد تست‌ها و assertionها هرگز کمتر از آخرین gate پاس‌شده نباشد؛
- rubocop تمیز باشد؛
- همهٔ caseهای ضبط‌شده یکسان باشند.

هر بررسیِ ردشده یک `fix` همراه دارد: اول آن را اجرا کنید.

## در CI

GitHub Action همراه پروژه، `gate` را روی هر pull request اجرا می‌کند: [CI](/fa/docs/reference/ci) را ببینید.

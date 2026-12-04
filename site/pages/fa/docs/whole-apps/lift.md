---
title: "Lift و cut-over"
description: "حذف پروکسی وقتی دیگر هیچ چیز fallback نمی‌شود، و سپس cut-over."
---

# Lift و cut-over

وقتی نرخ fallback صفر باشد و همهٔ unitها از `gate` عبور کنند:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

آنچه باقی می‌ماند یک اپ خالص Rails است.

## بعد از lift

اپ Rails دیگر لازم نیست ساختار نسخهٔ اصلی را تقلید کند. می‌توان یک دور بازسازی ساختار (resourceهای
RESTful، concernها، form objectها، Turbo Stream به‌جای جاهایی که نسخهٔ اصلی polling می‌کرد) انجام داد، هر بار یک تغییر،
و بعد از هر تغییر بازپخش باید پاس شود.

## Cut-over

تصمیم cut-over با شماست. تا وقتی نسخهٔ اصلی هنوز توسعه داده می‌شود، `app replay`، `bin/rails test` و `drift` را در CI
در حال اجرا نگه دارید. برای گام‌هایی که فقط خودتان می‌توانید انجام دهید (DNS، secretها، deploy روی production،
بازنشسته کردن نسخهٔ اصلی)، ایجنت فایل `rails/port/cutover.sh` را می‌نویسد: یک اسکریپت تعاملی که
گام‌به‌گام پیش می‌رود و در هر گام راه بازگشت را پیشنهاد می‌دهد.

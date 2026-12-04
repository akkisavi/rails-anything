---
title: "Bridge"
description: "تولید اسکلت Ruby برای یک function از نسخهٔ اصلی."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

unitها functionهای نسخهٔ اصلی‌اند: قواعد قیمت‌گذاری، parserها، validatorها، formatterها. `bridge`
اسکلت Ruby را در `rails/app/services/<module>.rb` می‌نویسد (متدهای ماژول، یا یک کلاس برای
service objectهای بدون state) و تسک بعدی را در `rails/port/TASK.md`.

`bridge` هرگز متدی را که از قبل وجود دارد بازنویسی نمی‌کند.

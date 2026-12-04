---
title: "Analyze"
description: "برنامه‌ریزی مهاجرت: routeها، templateها، functionها در waveها، وابستگی‌ها و تصمیم‌ها."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` فقط گزارش می‌دهد. یک دستور معمولی است، پس این گزارش هیچ توکنی مصرف نمی‌کند. این موارد را فهرست می‌کند:

- زبان‌ها و فریم‌ورک‌هایی که از روی مخزن تشخیص داده شده‌اند؛
- routeها، templateها و functionها، دسته‌بندی‌شده در [waveها](/fa/docs/concepts/the-loop#wave%D9%87%D8%A7)، همراه با
  unitهای `start_here`؛
- همهٔ وابستگی‌ها با معادلشان در Rails، و `rails: null` جایی که معادلی وجود ندارد؛
- ریسک‌های هر unit، در `file:line` مربوط به آن‌ها؛
- تصمیم‌هایی که باید با شما نهایی شوند، هر کدام با یک پیشنهاد.

وابستگی‌ای که معادلی در Rails ندارد هرگز بی‌سروصدا از صفر نوشته نمی‌شود: آن را با منابع
دست‌اول بررسی کنید و علامت‌گذاری‌اش کنید.

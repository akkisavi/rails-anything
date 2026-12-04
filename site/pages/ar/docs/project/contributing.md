---
title: "المساهمة"
description: "كيف تساهم في Rails Anything."
---

# المساهمة

نرحّب بالـ issues والـ pull requests على [GitHub](https://github.com/akkisavi/rails-anything).

قبل فتح pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **لا تزيّف النتائج أبدًا.** لا أرقام مكتوبة يدويًا ولا واجهات لميزات غير موجودة؛ وصِف الأشياء
  غير المكتملة بأنها "مخطط لها".
- تغيير دلالات الـ gate يتطلب spec وسطرًا في `docs/decisions.md`.
- إضافة لغة تتطلب recorder، وإدخالًا في السجل (registry)، وspecs: راجع
  `docs/ADDING_A_LANGUAGE.md` في المستودع.

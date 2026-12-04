---
title: "Bridge"
description: "ولّد هيكل Ruby لدالة واحدة من التطبيق الأصلي."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

الوحدات هي دوال التطبيق الأصلي: قواعد التسعير، والمحلّلات (parsers)، والمدقّقات (validators)،
والمنسّقات (formatters). يكتب `bridge` هيكل Ruby في `rails/app/services/<module>.rb` (توابع
module، أو class لكائنات الخدمة عديمة الحالة) والمهمة التالية في `rails/port/TASK.md`.

لا يستبدل `bridge` أبدًا تابعًا موجودًا مسبقًا.

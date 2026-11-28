---
title: "القواعد"
description: "السلوك الذي صحّحته، تلتزم به كل قطعة لاحقة."
---

# القواعد

```sh
ruby-anything rules <repo>                    # list the rules
ruby-anything rules <repo> --add "<rule>"     # add one
```

عندما تصحّح سلوك النسخة المنقولة، يضيف الوكيل التصحيح كقاعدة على الفور. كل قطعة لاحقة تقرأ القواعد
قبل أن تكتب الكود، فلا يتكرر الخطأ نفسه مرتين. توجد القواعد في `rails/port/RULES.md`.

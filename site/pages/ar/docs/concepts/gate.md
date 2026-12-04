---
title: "Gate"
description: "الاكتمال يعني نجاح gate."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## ما الذي تفحصه gate الوحدة

- أن الوحدة مسجَّلة، وأن التسجيل لم يُمس (ملف `cases.jsonl` المعدَّل يفشل)؛
- أن التسجيل حديث (إذا تغيّر الأصل: سجّل مجددًا)؛
- أن صياغة Ruby صحيحة وأن التابع معرَّف؛
- عدم وجود stubs من نوع `NotImplementedError` / `TODO` ولا استدعاءات debugger؛
- أن النتائج محسوبة: الإجابات المسجَّلة المكتوبة داخل الكود تفشل؛
- أن النسخة المنقولة لا تتجاوز 3 أضعاف عدد أسطر الأصل زائد 50؛
- أن كل `raise` / `throw` في الأصل تصل إليه حالة مسجَّلة (أضف واحدة باستخدام
  `record --inputs` عندما تذكرها gate)؛
- أن الاختبارات والتأكيدات (assertions) لا تقل أبدًا عن عددها عند آخر gate ناجحة؛
- أن rubocop نظيف؛
- أن كل حالة مسجَّلة متطابقة.

كل فحص فاشل يحمل `fix`: شغّله أولًا.

## في CI

يشغّل GitHub Action المرفق `gate` على كل pull request: راجع [CI](/ar/docs/reference/ci).

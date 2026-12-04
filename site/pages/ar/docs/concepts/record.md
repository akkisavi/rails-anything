---
title: "Record"
description: "سجّل ما تُرجعه الدالة الأصلية وما ترميه من استثناءات وما تطبعه."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

يشغّل `record` التطبيق الأصلي على مدخلات مولَّدة ومُعطاة ويحفظ ما يُرجعه كل استدعاء وما يرميه من
استثناءات وما يطبعه في `rails/port/cases/*.jsonl`. هذه الحالات هي المواصفة التي يجب أن تطابقها
النسخة المنقولة.

## اختباراتك تصبح حالات

يشغّل `--from-tests -- <test command>` مجموعة الاختبارات الخاصة بالأصل مع إضافة أدوات مراقبة إلى
الدالة (Python وTypeScript وJavaScript)، ويصبح كل استدعاء مميز تجريه حالةً بجانب الحالات المولَّدة
(استخدم `--no-generate` للاكتفاء بها). يُستعاد الملف المصدري كما كان بايتًا ببايت بعد ذلك، حتى بعد
حدوث انهيار.

## الساعة

عندما تقرأ الدالة الساعة (`datetime.now` أو `Date.now` أو `time.time` أو `date.today`)، سجّل
باستخدام `--pin-clock`. عندها يرى الأصل التاريخ 2026-01-01T00:00:00Z، ويشغّل `diff` النسخة المنقولة
مع تجميد `Time.now` و`Date.today` و`DateTime.now` عند اللحظة نفسها.

الأرقام العشوائية لا يمكن أن تتطابق عبر اللغات: اجعل القيمة العشوائية وسيطًا (أو احقن مولّدًا)
بدلًا من ذلك.

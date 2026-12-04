---
title: "Lift والانتقال النهائي"
description: "أزل الـ proxy عندما لا يعود أي شيء إلى الأصل، ثم انتقل نهائيًا."
---

# Lift والانتقال النهائي

عندما يصبح معدل الرجوع 0 وتجتاز كل وحدة `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

ما يتبقى هو تطبيق Rails خالص.

## بعد الرفع

لم يعد تطبيق Rails مضطرًا إلى محاكاة بنية الأصل. يمكن أن تليه جولة إعادة تشكيل (موارد RESTful،
وconcerns، وform objects، وTurbo Streams حيث كان الأصل يستخدم polling)، تغييرًا واحدًا في كل مرة
مع نجاح إعادة التشغيل بعد كل تغيير.

## الانتقال النهائي

أنت من يقرر الانتقال النهائي. أبقِ `app replay` و`bin/rails test` و`drift` تعمل في CI ما دام
الأصل قيد التطوير. وللخطوات التي لا يستطيع تنفيذها سواك (DNS، والأسرار، والنشر على الإنتاج،
وإيقاف الأصل)، يكتب الوكيل `rails/port/cutover.sh`: سكربت تفاعلي يمرّ بك على خطوة واحدة في كل مرة
ويعرض طريق التراجع عند كل خطوة.

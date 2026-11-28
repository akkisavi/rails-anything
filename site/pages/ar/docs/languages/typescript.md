---
title: "من TypeScript وJavaScript إلى Ruby"
description: "كيف تُقابَل بُنى TypeScript وJavaScript بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من TypeScript وJavaScript إلى Ruby

أداة التسجيل: محوّل Node (تُستورد الوحدات وتُحوَّل TypeScript أولًا). الأطر:
يعثر `analyze` على مسارات Express وFastify وKoa وNestJS؛ وتصبح صفحات React/Vue/Angular/Svelte/Next.js
واجهات ERB (راجع frontend.md).

## البُنى

- **الأخطاء**: ‏`throw new Error(m)` -> ‏`raise m` ‏(RuntimeError)؛ و`TypeError` -> ‏`TypeError`؛
  و`RangeError` -> ‏`RangeError` (أو ArgumentError)؛ و`class X extends Error` المخصص ->
  `class X < StandardError`. رفض الوعد يعادل إطلاق استثناء.
- **null / undefined** -> ‏`nil`. يختفي مفتاح الكائن الذي يحمل `undefined` من `JSON.stringify`؛
  وتبقى قيم `nil` في `render json:` في Rails على هيئة `null`. استخدم `compact` عندما يعتمد الأصل على
  اختفاء المفاتيح غير المعرّفة.
- **الأعداد**: نوع واحد هو `number`. تعود النتائج الصحيحة كأعداد صحيحة في التسجيلات والكسرية
  كأعداد عشرية. ‏`Number.isInteger(5.0)` صحيحة. أرجع `Integer` عندما يُظهر التسجيل أعدادًا صحيحة.
- **القيم الصادقة**: ‏`0` و`""` و`NaN` و`null` و`undefined` زائفة في JS؛ وفقط `nil`/`false` في Ruby.
  ‏`x || default` -> ‏`x.presence || default` للنصوص، مع فحص الصفر صراحةً للأعداد. ‏`??` ->
  `x.nil? ? default : x`.
- **المصفوفات**: ‏`map/filter/reduce/find/some/every/includes` -> ‏`map/select/reduce/find/any?/all?/include?`.
  ترتّب `arr.sort()` بلا مقارنة العناصر **كنصوص** (`[10, 9, 1].sort() == [1, 10, 9]`): انقل ذلك
  باستخدام `sort_by(&:to_s)`. ‏`sort((a, b) => a - b)` -> ‏`sort`.
- **الكائنات** تحتفظ بترتيب الإدراج، عدا المفاتيح الشبيهة بالأعداد الصحيحة التي تضعها JS أولًا بترتيب تصاعدي.
  النشر `{...a, ...b}` -> ‏`a.merge(b)`. التسلسل الاختياري `a?.b` -> ‏`a&.dig(:b)` / ‏`&.`.
- **النصوص**: تعدّ `length` والفهارس وحدات UTF-16؛ فالرمز التعبيري يساوي 2. تعدّ Ruby نقاط الترميز.
  ستُظهر الحالات المسجَّلة أثر الرموز التعبيرية أو المحارف خارج المستوى الأساسي على الطول أو التقطيع أو الفهرسة؛ استخدم
  `s.encode("UTF-16LE").bytesize / 2` لمطابقة الطول. تبدّل `substring` الوسيطين المعكوسين؛
  وتقبل `slice` القيم السالبة. ‏`toUpperCase` مستقلة عن اللغة مثل `upcase`.
- **Express**: ‏`req.params` / ‏`req.query` / ‏`req.body` -> ‏`params`؛ و`res.status(201).json(x)` ->
  `render json: x, status: :created`؛ و`res.redirect(path)` -> ‏`redirect_to path` ‏(302 في كليهما)؛
  والوسيط البرمجي -> ‏`before_action` / وسيط Rack؛ و`express.static` -> ‏`public/`.
- **العمليات غير المتزامنة**: تصبح سلاسل `await` استدعاءات متتابعة؛ و`Promise.all` لعمليات الإدخال والإخراج -> متتابعة، أو
  خيوط فقط عندما يقرر ADR أن زمن الاستجابة مهم.
- **Mongoose / Prisma / Sequelize / TypeORM** -> نماذج ActiveRecord؛ تحتاج مستندات Mongo إلى
  قرار مخطط (ADR) أو حزمة mongoid.

## الفخاخ

- **التقريب**: ‏`Math.round(-2.5) == -2` (النصف نحو الموجب اللانهائي)؛ وفي Ruby ‏`-2.5.round == -3`. استخدم
  `(x + 0.5).floor`. تقرّب `toFixed(2)` القيمة الثنائية: ‏`(1.005).toFixed(2) == "1.00"`؛ وكذلك
  `format("%.2f", 1.005) == "1.00"` في Ruby، لكن `1.005.round(2) == 1.01`: استخدم `format`.
- **قسمة الأعداد الصحيحة**: ‏`7 / 2 == 3.5`؛ تقرّب `Math.floor(7 / 2)` نحو الأسفل، وتقطع `Math.trunc`
  نحو الصفر (تختلف الأعداد السالبة). تأخذ `%` إشارة المقسوم (`-7 % 2 == -1`)؛ وتأخذ Ruby إشارة
  المقسوم عليه (`1`): استخدم `remainder`.
- **التعبيرات النمطية**: غياب علامة `u` يعني أن `\w` من ASCII (كما في Ruby). تحتفظ `/g` مع `.test()` بحالة `lastIndex`
  بين الاستدعاءات: انقل الخطأ فقط إذا سُجّل.
- **التواريخ**: تبدأ الأشهر من 0 في `new Date(y, m, d)`؛ ويستخدم `Date.parse` UTC لنص التاريخ وحده.
- **parseInt("12px") == 12**؛ تطلق `Integer("12px")` في Ruby استثناءً: استخدم `"12px".to_i` (لكن `to_i` تُرجع 0
  حيث تُرجع `parseInt` القيمة `NaN`).
- **التحويل الضمني في `==`** ‏(`"1" == 1`): انقل التحويل صراحةً عندما تعتمد عليه حالة مسجَّلة.

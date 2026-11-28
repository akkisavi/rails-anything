---
title: "من Python إلى Ruby"
description: "كيف تُقابَل بُنى Python بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من Python إلى Ruby

أداة التسجيل: محوّل Python (تُستورد الدوال وتُستدعى؛ ويُشغَّل الكود على المستوى الأعلى).
الأطر: يعثر `analyze` على مسارات Flask وFastAPI وDjango.

## البُنى

- **الأخطاء**: `raise ValueError(...)` -> `raise ArgumentError, "..."`؛ `KeyError` -> `KeyError`؛
  `IndexError` -> `IndexError`؛ `TypeError` -> `TypeError`؛ وclasses الاستثناءات الخاصة بالتطبيق ->
  `class Name < StandardError` بالاسم نفسه.
- **None** -> `nil`؛ ومعاملات `Optional[T]` قيمتها الافتراضية `nil`. يتصرف `x or default` بالطريقة نفسها
  فقط عندما لا تكون `x` أبدًا `0` أو `""` أو `[]` أو `{}`: فـ Python يعاملها كـ false، أما Ruby فلا. استخدم
  `x.presence || default` أو فحوصًا صريحة.
- **القيم الصادقة (Truthiness)**: `if items:` -> `if items.any?` (أو `unless items.empty?`)؛ `if s:` ->
  `unless s.empty?`؛ `if n:` -> `unless n.zero?`.
- **Comprehensions** -> `map` / `select` / `filter_map` / `each_with_object`؛ `dict(zip(a, b))` ->
  `a.zip(b).to_h`؛ `enumerate` -> `each_with_index`؛ `sorted(x, key=f)` -> `sort_by` (مستقر في
  كليهما)؛ `sum` -> `sum`.
- **النصوص**: `len` والتقطيع (slicing) والفهارس تعدّ نقاط الترميز (code points) مثل `String#length`/`[]` في Ruby؛ `s[a:b]`
  -> `s[a...b]`؛ و`s[-1]` يعمل بالطريقة نفسها؛ وf-strings -> استيفاء النصوص؛ و`str.split()` بلا وسيط
  -> `split` (كلاهما يدمج المسافات البيضاء) لكن `split(" ")` يختلف: Python يحتفظ بالنصوص الفارغة، أما
  `split(" ")` في Ruby فبأسلوب awk؛ استخدم `split(/ /, -1)`.
- **Dicts** تحافظ على ترتيب الإدراج مثل hashes في Ruby. تبقى المفاتيح النصية نصوصًا (`"name"`)، لا symbols،
  عندما تصل إلى JSON.
- **Classes**: dataclasses -> `Struct` / `Data.define` أو classes عادية؛ `@property` -> توابع
  قراءة؛ `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: الـ views -> إجراءات controller؛ `request.args` -> `params`؛ `jsonify(x)` ->
  `render json: x`؛ `abort(404)` -> `head :not_found` (أو body الخطأ الخاص بالأصل)؛ وDjango ORM ->
  ActiveRecord (`filter` -> `where`، `exclude` -> `where.not`، `get` -> `find_by!`،
  `select_related` -> `includes`).

## الفخاخ

- **التقريب**: `round(2.5) == 2` (النصف إلى الزوجي). وفي Ruby `2.5.round == 3`. استخدم `round(half: :even)`.
  ويقرّب `round(x, 2)` أيضًا النصف إلى الزوجي على القيمة الثنائية: `round(2.675, 2) == 2.67`.
- **القسمة**: يُرجع `/` دائمًا float (`7 / 2 == 3.5`، `4 / 2 == 2.0`)؛ وفي Ruby `7 / 2 == 3`.
  استخدم `fdiv` أو `/ 2.0`. ويقرّب `//` نحو الأسفل: `-7 // 2 == -4` مثل `-7 / 2` في Ruby.
- **باقي القسمة** يأخذ إشارة المقسوم عليه في كلتا اللغتين (`-7 % 2 == 1`): متطابق.
- **Ints مقابل floats**: يميّز `diff` بين `2` و`2.0`؛ والدالة التي تُرجع `x / 2` تُرجع floats
  حتى عندما تكون `x` زوجية.
- **الأعداد الصحيحة الكبيرة** لا تتجاوز حدودها أبدًا في أي من اللغتين: متطابق.
- **`str.isalpha`/`isdigit`** تدعمان Unicode؛ وكذلك `/[[:alpha:]]/` في Ruby، أما `/[a-z]/` فلا.
- **Regex**: في Python يطابق `\w` و`\d` الحروف والأرقام في Unicode؛ أما في Ruby فهي ASCII فقط. استخدم
  `\p{Word}` / `\p{Nd}` أو `[[:alnum:]_]` عندما يتعامل الأصل مع نص غير ASCII. يثبّت `re.match` المطابقة
  عند البداية فقط (`\A` في Ruby)؛ و`re.fullmatch` -> `\A...\z`.
- **فرز أنواع مختلطة** يرمي `TypeError` في Python؛ ويرمي Ruby `ArgumentError`.
- **الوسائط الافتراضية القابلة للتعديل** (`def f(x=[])`) تتشارك الحالة بين الاستدعاءات؛ انقل هذا الخطأ فقط إذا
  أظهرته حالة مسجَّلة.
- **الساعة والعشوائية**: ثبّتهما (مرّر الوقت كوسيط)، أو اسأل المستخدم عن الـ wildcards.

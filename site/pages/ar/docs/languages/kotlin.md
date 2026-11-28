---
title: "من Kotlin إلى Ruby"
description: "كيف تُقابَل بُنى Kotlin بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من Kotlin إلى Ruby

أداة التسجيل: محوّل Kotlin متعدد اللغات (kotlinc + الـ driver الخاص بـ Java). الدوال على المستوى الأعلى
قابلة للتسجيل. يعثر `analyze` على مسارات Ktor وSpring (Kotlin)؛ واقرأ java.md للاطلاع على Spring.

## البُنى

- **أمان null**: `String?` -> قد تكون `nil`؛ `?.` -> `&.`؛ `?:` -> `||` (عندما لا تكون false قيمة صالحة)
  أو `.nil? ? d : x`؛ `!!` -> ارمِ أخطاء شبيهة بـ `NoMethodError` فقط حيث تُظهرها حالة مسجَّلة.
- **الأخطاء**: `require(cond) { msg }` -> `raise ArgumentError, msg unless cond`؛ `check()` ->
  `RuntimeError` (IllegalStateException)؛ `error(msg)` -> `raise msg`.
- **Data classes** -> `Data.define` (مساواة بالقيمة، و`with` بدلًا من `copy`).
- **Sealed classes / `when`** -> مطابقة أنماط `case ... in` أو `case` على الـ class.
- **المجموعات**: `map/filter/fold/groupBy/associateBy/sumOf/joinToString` ->
  `map/select/reduce/group_by/index_by/sum/join`. القائمة `listOf` غير قابلة للتعديل: استخدم `freeze` إذا كان التعديل
  سيُعدّ خطأً.
- **Ktor**: `get("/x/{id}") { call.respond(HttpStatusCode.OK, x) }` -> route + `render json:`.

## الفخاخ

- فخاخ الأرقام نفسها الموجودة في Java: تجاوز `Int` يلتف، و`/` يقتطع نحو الصفر، و`%` يأخذ
  إشارة المقسوم (`remainder`)، و`roundToInt()` يقرّب النصف للأعلى نحو +ما لا نهاية (`2.5 -> 3`،
  `-2.5 -> -2`).
- يعدّ `String.length` وحدات UTF-16؛ ويرمي `substring` استثناء `StringIndexOutOfBoundsException`
  (-> `IndexError`) حيث يُرجع Ruby القيمة `nil`.
- يرمي `toInt()` على نص استثناء `NumberFormatException` (-> `ArgumentError`، مثل `Integer(s)`)؛
  و`toIntOrNull()` -> `Integer(s, exception: false)`.

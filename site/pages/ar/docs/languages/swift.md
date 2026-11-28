---
title: "من Swift إلى Ruby"
description: "كيف تُقابَل بُنى Swift بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من Swift إلى Ruby

أداة التسجيل: محوّل Swift متعدد اللغات (‏swiftc مع برنامج تشغيل مولَّد). يمكن تسجيل الدوال الحرة والتوابع
الساكنة. تُفحص مسارات Vapor عبر تسجيل التطبيق وإعادة تشغيله.

## البُنى

- **`throws`**: ‏`throw ValidationError.empty` -> ‏`raise ValidationError, "empty"` مع صنف Ruby
  مطابق لكل تعداد أخطاء، أو `ArgumentError` للمدخلات غير الصالحة البسيطة.
- **القيم الاختيارية**: ‏`String?` -> ‏`nil`؛ و`if let`/`guard let` -> ‏`return ... if x.nil?`؛ و`??` ->
  `.nil? ? d : x`؛ وفك القيمة الإجباري `!` -> إطلاق استثناء فقط حيث تظهره حالة مسجَّلة.
- **الهياكل والتعدادات**: أنواع القيم -> ‏`Data.define`؛ والتعدادات ذات القيم المرتبطة -> ‏`Data.define`
  لكل حالة مع `case ... in`؛ وتحدد مفاتيح `Codable` أسماء JSON ‏(`CodingKeys`).
- **المجموعات**: ‏`map/filter/reduce/compactMap/first(where:)/sorted(by:)` ->
  `map/select/reduce/filter_map/find/sort_by`.
- **Vapor**: ‏`app.get("x", ":id") { req in ... }` -> مسار وإجراء؛ و`req.parameters.get("id")` ->
  `params[:id]`؛ و`Abort(.notFound)` -> ‏`head :not_found` مع المتن المسجَّل.

## الفخاخ

- **تجاوز الأعداد الصحيحة** يسبب خطأً يوقف التنفيذ بدل الالتفاف؛ أما `&+` فيلتف. تقطع `/` نحو الصفر
  (بينما تقرّب Ruby نحو الأسفل)؛ وتأخذ `%` إشارة المقسوم (`remainder`).
- **التقريب**: ‏`rounded()` تقرّب النصف بعيدًا عن الصفر (`round` في Ruby)؛ و`.toNearestOrEven` ->
  `round(half: :even)`. ‏`String(format: "%.2f")` -> ‏`format("%.2f")`.
- **النصوص**: تعدّ `count` عناقيد المحارف (الرمز التعبيري مع لون البشرة يساوي 1)؛ أما `length` في Ruby
  فتعدّ نقاط الترميز: استخدم `s.grapheme_clusters.length`. تستخدم الفهرسة `String.Index` لا الأعداد الصحيحة.
- ترتيب **القاموس** عشوائي: رتّب المخرجات التي جاءت منه.

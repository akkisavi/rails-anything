---
title: "من Java وSpring Boot إلى Ruby"
description: "كيف تُقابَل بُنى Java وSpring Boot بـ Ruby وRails، والفخاخ التي تجعل الحالات المسجَّلة تختلف."
---

# من Java وSpring Boot إلى Ruby

أداة التسجيل: محوّل Java متعدد اللغات (javac + driver مولَّد). التوابع `public static` و
التوابع العامة في الـ classes عديمة الحالة (بلا حقول instance، وبلا وسائط للـ constructor، مثل
مساعدات `@Service`/`@Component` المعتادة) قابلة للتسجيل؛ تُزال تعليقات Spring التوضيحية (annotations) أثناء
التسجيل، وتوضع ملفات jar الخاصة بالاعتماديات في `target/dependency` (`mvn dependency:copy-dependencies`) على
الـ classpath. أما الـ classes ذات الاعتماديات المحقونة فتُفحص عبر app record/replay.

## من Spring إلى Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + إجراء controller، `render json:` |
| `@Controller` + قالب Thymeleaf | إجراء controller + ERB view (frontend.md) |
| `@PathVariable`، `@RequestParam`، `@RequestBody` | `params[:id]`، `params[:q]`، `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| استثناء `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` في `ApplicationController` بالـ body والحالة نفسيهما |
| `@Service` | كائن خدمة في `app/services` |
| `@Entity` + `JpaRepository` | نموذج ActiveRecord؛ الاستعلامات المشتقة (`findByEmail`) -> `find_by(email:)`؛ `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`، `@Size`، `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | مولّد المصادقة في Rails + `before_action`؛ حافظ على تجزئات bcrypt |
| `application.properties` / `@Value` | `config/*.yml`، وcredentials، و`ENV.fetch` |
| `@Scheduled` | مهام Solid Queue المتكررة (`config/recurring.yml`) |
| أسماء حقول Jackson (camelCase) | حافظ على المفاتيح بصيغة camelCase في `render json:` (`as_json` مع تحويل للمفاتيح أو hashes صريحة) |

## البُنى

- **الأخطاء**: `IllegalArgumentException` -> `ArgumentError`؛ `IllegalStateException` ->
  `RuntimeError`؛ `NoSuchElementException` (`Optional.get`، `orElseThrow`) -> `KeyError` أو الخطأ
  الخاص بالتطبيق؛ `NullPointerException` -> `NoMethodError` (انقله فقط عندما تُظهره حالة مسجَّلة).
- **Optional** -> التعامل مع `nil`؛ `orElse(d)` -> `|| d` (أو `.nil? ? d : x` عندما تكون false قيمة صالحة).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`؛ `Collectors.groupingBy`
  -> `group_by`؛ `joining(", ")` -> `join(", ")`؛ `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Records / POJOs** -> `Data.define` / `Struct` / classes عادية مع `attr_reader`.
- **التحميل الزائد (Overloads)** -> وسائط اختيارية أو keyword arguments؛ افحص الحالات المسجَّلة لكل نسخة محمّلة.

## الفخاخ

- **تجاوز الأعداد الصحيحة**: يلتف `int` عند 2^31 (`Integer.MAX_VALUE + 1` سالب)؛ و`long` عند 2^63.
  الأعداد الصحيحة في Ruby لا تتجاوز حدودها أبدًا. انقل الالتفاف (`((x + 2**31) % 2**32) - 2**31`) فقط حيث
  تصل إليه حالة مسجَّلة.
- **القسمة الصحيحة** تقتطع نحو الصفر (`-7 / 2 == -3`)؛ بينما Ruby يقرّب نحو الأسفل (`-4`). استخدم
  `(a.fdiv(b)).truncate` أو `a.quo(b).truncate`. و`%` يأخذ إشارة المقسوم: استخدم `remainder`.
- **التقريب**: `Math.round(-2.5) == -2` (النصف للأعلى نحو +ما لا نهاية)؛ و`BigDecimal` مع
  `RoundingMode.HALF_EVEN` -> `round(half: :even)`؛ و`HALF_UP` -> `round(half: :up)`.
- **المبالغ المالية بـ BigDecimal** -> `BigDecimal` في Ruby (require "bigdecimal")؛ ولا تستخدم Float للمال أبدًا.
- **النصوص**: يعدّ `length()` وحدات UTF-16 مثل JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` مقابل `==`: في Ruby يقارن `==` القيم.
- **Regex**: في Java يكون `\w` بنطاق ASCII ما لم يُستخدم `UNICODE_CHARACTER_CLASS`: مثل Ruby. ويثبّت `matches()`
  المطابقة على النص بأكمله (`\A...\z`)؛ أما `find()` فلا.
- ترتيب التكرار في **HashMap** غير محدد؛ ويحافظ `LinkedHashMap` على ترتيب الإدراج مثل hashes في Ruby؛
  و`TreeMap` مفروز (`sort.to_h`). رتّب قبل الإخراج حيث استخدم الأصل `HashMap` وأظهرت
  حالة مسجَّلة ترتيبًا معينًا.

---
title: "از Java و Spring Boot به Ruby"
description: "نگاشت ساختارهای Java و Spring Boot به Ruby و Rails و دام‌هایی که موارد ضبط‌شده را متفاوت می‌کنند."
---

# از Java و Spring Boot به Ruby

ضبط‌کننده: آداپتور چندزبانه Java (‏javac و درایور تولیدشده). متدهای `public static` و
متدهای عمومی کلاس‌های بدون حالت (بدون فیلد نمونه و آرگومان سازنده، مانند ابزارهای
`@Service`/`@Component`) قابل ضبط‌اند؛ حاشیه‌نویسی‌های Spring برای ضبط حذف می‌شوند و jarهای وابستگی در
`target/dependency` ‏(`mvn dependency:copy-dependencies`) در classpath قرار می‌گیرند. کلاس‌های دارای وابستگی تزریق‌شده با ضبط و بازپخش برنامه بررسی می‌شوند.

## از Spring به Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + اکشن controller، ‏`render json:` |
| `@Controller` + قالب Thymeleaf | اکشن controller و view در ERB ‏(frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| خطای `@ResponseStatus(NOT_FOUND)` / ‏`@ControllerAdvice` | `rescue_from` در `ApplicationController` با همان بدنه و وضعیت |
| `@Service` | شیء سرویس در `app/services` |
| `@Entity` + `JpaRepository` | مدل ActiveRecord؛ پرس‌وجوی مشتق‌شده (`findByEmail`) -> ‏`find_by(email:)`؛ ‏`@Query` -> scope / ‏`where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| اعتبارسنجی Bean ‏(`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | مولد احراز هویت Rails و `before_action`؛ هش bcrypt را حفظ کنید |
| `application.properties` / `@Value` | `config/*.yml`، اطلاعات محرمانه، ‏`ENV.fetch` |
| `@Scheduled` | کارهای دوره‌ای Solid Queue ‏(`config/recurring.yml`) |
| نام فیلد Jackson ‏(camelCase) | کلیدهای camelCase را در `render json:` حفظ کنید (`as_json` با تبدیل کلید یا hash صریح) |

## ساختارها

- **خطاها**: ‏`IllegalArgumentException` -> ‏`ArgumentError`؛ ‏`IllegalStateException` ->
  `RuntimeError`؛ ‏`NoSuchElementException` ‏(`Optional.get`, `orElseThrow`) -> ‏`KeyError` یا خطای خود برنامه؛
  `NullPointerException` -> ‏`NoMethodError` (فقط وقتی مورد ضبط‌شده نشان دهد منتقل کنید).
- **Optional** -> مدیریت `nil`؛ ‏`orElse(d)` -> ‏`|| d` (یا `.nil? ? d : x` وقتی false مقدار است).
- **Streamها**: ‏`stream().filter().map().collect(toList())` -> ‏`select.map`؛ ‏`Collectors.groupingBy`
  -> ‏`group_by`؛ ‏`joining(", ")` -> ‏`join(", ")`؛ ‏`sorted(comparing(X::y))` -> ‏`sort_by(&:y)`.
- **Record / POJO** -> ‏`Data.define` / ‏`Struct` / کلاس عادی با `attr_reader`.
- **Overloadها** -> آرگومان اختیاری یا کلیدواژه‌ای؛ موارد ضبط‌شده هر overload را بررسی کنید.

## دام‌ها

- **سرریز صحیح**: ‏`int` در 2^31 wrap می‌شود (`Integer.MAX_VALUE + 1` منفی است)؛ ‏`long` در 2^63.
  اعداد صحیح Ruby سرریز نمی‌کنند. فقط جایی که مورد ضبط‌شده به wrap می‌رسد آن را منتقل کنید
  (`((x + 2**31) % 2**32) - 2**31`).
- **تقسیم صحیح** به سمت صفر قطع می‌کند (`-7 / 2 == -3`)؛ Ruby به پایین گرد می‌کند (`-4`). از
  `(a.fdiv(b)).truncate` یا `a.quo(b).truncate` استفاده کنید. ‏`%` علامت مقسوم را می‌گیرد: از `remainder` استفاده کنید.
- **گرد کردن**: ‏`Math.round(-2.5) == -2` (نیمه به سمت مثبت بی‌نهایت)؛ ‏`BigDecimal` با
  `RoundingMode.HALF_EVEN` -> ‏`round(half: :even)`؛ ‏`HALF_UP` -> ‏`round(half: :up)`.
- **پول BigDecimal** -> ‏`BigDecimal` در Ruby (require "bigdecimal")؛ هرگز Float برای پول نباشد.
- **رشته‌ها**: ‏`length()` مانند JS واحدهای UTF-16 را می‌شمارد. ‏`String.format("%.2f")` -> ‏`format("%.2f")`.
  ‏`equals` در برابر `==`: در Ruby ‏`==` مقادیر را مقایسه می‌کند.
- **Regex**: ‏`\w` در Java از ASCII است مگر با `UNICODE_CHARACTER_CLASS`؛ مانند Ruby. ‏`matches()` کل رشته
  (`\A...\z`) را مقید می‌کند؛ ‏`find()` خیر.
- ترتیب پیمایش **HashMap** مشخص نیست؛ ‏`LinkedHashMap` مانند hash در Ruby ترتیب درج را حفظ می‌کند؛
  `TreeMap` مرتب است (`sort.to_h`). جایی که اصل از `HashMap` استفاده می‌کند و مورد ضبط‌شده ترتیب نشان می‌دهد،
  پیش از خروجی مرتب کنید.

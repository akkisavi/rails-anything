---
title: "Java və Spring Boot-dan Ruby-yə"
description: "Java və Spring Boot konstruksiyalarının Ruby və Rails-ə uyğunluğu və qeydə alınmış hallarda fərq yaradan məqamlar."
---

# Java və Spring Boot-dan Ruby-yə

Recorder: çoxdilli Java adapteri (javac + yaradılmış driver). `public static` metodlar və vəziyyətsiz siniflərin public metodları (instance sahələri və constructor arqumentləri olmayan, tipik `@Service`/`@Component` köməkçiləri) qeydə alına bilər; qeyd üçün Spring annotasiyaları çıxarılır və `target/dependency` daxilindəki asılılıq jar-ları (`mvn dependency:copy-dependencies`) classpath-ə əlavə edilir. Yeridilmiş asılılıqları olan siniflər tətbiqin qeyd/təkrar icrası ilə yoxlanır.

## Spring-dən Rails-ə

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + controller action, `render json:` |
| `@Controller` + Thymeleaf şablonu | controller action + ERB view (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` xətası / `@ControllerAdvice` | eyni gövdə və statusla `ApplicationController` daxilində `rescue_from` |
| `@Service` | `app/services` daxilində servis obyekti |
| `@Entity` + `JpaRepository` | ActiveRecord modeli; törəmə sorğular (`findByEmail`) -> `find_by(email:)`; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails autentifikasiya generatoru + `before_action`; bcrypt heşlərini saxlayın |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue təkrarlanan job-ları (`config/recurring.yml`) |
| Jackson sahə adları (camelCase) | `render json:` daxilində camelCase açarlarını saxlayın (açar çevirməli `as_json` və ya açıq hash-lər) |

## Konstruksiyalar

- **Xətalar**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` -> `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` və ya tətbiqin öz xətası; `NullPointerException` -> `NoMethodError` (yalnız qeydə alınmış halda görünəndə köçürün).
- **Optional** -> `nil` emalı; `orElse(d)` -> `|| d` (false dəyər olduqda `.nil? ? d : x`).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record-lar / POJO-lar** -> `Data.define` / `Struct` / `attr_reader` olan sadə siniflər.
- **Overload-lar** -> opsional və ya açar söz arqumentləri; hər overload-un qeydə alınmış hallarını yoxlayın.

## Diqqət ediləcək məqamlar

- **Tam ədəd daşması**: `int` 2^31-də (`Integer.MAX_VALUE + 1` mənfidir), `long` 2^63-də dövr edir. Ruby tam ədədləri daşmır. Bu davranışı (`((x + 2**31) % 2**32) - 2**31`) yalnız qeydə alınmış hal ona çatdıqda köçürün.
- **Tam ədəd bölməsi** sıfıra doğru kəsir (`-7 / 2 == -3`); Ruby aşağı yuvarlaqlaşdırır (`-4`). `(a.fdiv(b)).truncate` və ya `a.quo(b).truncate` istifadə edin. `%` bölünənin işarəsini alır: `remainder` istifadə edin.
- **Yuvarlaqlaşdırma**: `Math.round(-2.5) == -2` (yarımlar +sonsuzluğa doğru); `RoundingMode.HALF_EVEN` ilə `BigDecimal` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **BigDecimal ilə pul** -> Ruby `BigDecimal` (require "bigdecimal"); pul üçün heç vaxt Float istifadə etməyin.
- **Sətirlər**: `length()` JS kimi UTF-16 vahidlərini sayır. `String.format("%.2f")` -> `format("%.2f")`. `equals` və `==`: Ruby `==` dəyərləri müqayisə edir.
- **Regex**: Java `\w`, `UNICODE_CHARACTER_CLASS` olmadıqda ASCII-dir: Ruby ilə eyni. `matches()` bütün sətri lövbərləyir (`\A...\z`); `find()` etmir.
- **HashMap** iterasiya sırası müəyyən deyil; `LinkedHashMap` Ruby hash-ləri kimi daxil edilmə sırasını saxlayır; `TreeMap` sıralıdır (`sort.to_h`). Orijinal `HashMap` istifadə etdikdə və qeydə alınmış hal sıra göstərdikdə çıxışdan əvvəl sıralayın.

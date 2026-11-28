---
title: "Java va Spring Boot'dan Ruby'ga"
description: "Java va Spring Boot konstruksiyalari Ruby va Rails'ga qanday moslanishi hamda yozilgan holatlardagi nozik jihatlar."
---

# Java va Spring Boot'dan Ruby'ga

Recorder: ko'p tilli Java adapteri (javac + yaratilgan driver). `public static` metodlar va holatsiz klasslarning public metodlari (instance maydonlari va constructor argumentlari yo'q, odatiy `@Service`/`@Component` helper'lar) yozib olinadi; yozish uchun Spring annotation'lari olib tashlanadi va `target/dependency`dagi dependency jar'lari (`mvn dependency:copy-dependencies`) classpath'ga qo'shiladi. Inject qilingan dependency'li klasslar ilovani yozib olish/qayta ijro orqali tekshiriladi.

## Spring'dan Rails'ga

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + controller action, `render json:` |
| `@Controller` + Thymeleaf shabloni | controller action + ERB view (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` istisnosi / `@ControllerAdvice` | `ApplicationController`da ayni body va status bilan `rescue_from` |
| `@Service` | `app/services`dagi service object |
| `@Entity` + `JpaRepository` | ActiveRecord model; hosila so'rovlar (`findByEmail`) -> `find_by(email:)`; `@Query` -> scope / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails autentifikatsiya generatori + `before_action`; bcrypt hash'larni saqlang |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue davriy job'lari (`config/recurring.yml`) |
| Jackson maydon nomlari (camelCase) | `render json:`da camelCase kalitlarni saqlang (kalit transformatsiyasi bilan `as_json` yoki aniq hash'lar) |

## Konstruksiyalar

- **Xatolar**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` -> `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` yoki ilovaning o'z xatosi; `NullPointerException` -> `NoMethodError` (faqat yozilgan holat ko'rsatsa ko'chiring).
- **Optional** -> `nil`ni ishlash; `orElse(d)` -> `|| d` (false qiymat bo'lsa `.nil? ? d : x`).
- **Stream'lar**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO'lar** -> `Data.define` / `Struct` / `attr_reader`li oddiy klasslar.
- **Overload'lar** -> ixtiyoriy yoki keyword argumentlar; har bir overloadning yozilgan holatlarini tekshiring.

## Nozik jihatlar

- **Butun son toshishi**: `int` 2^31 da o'raladi (`Integer.MAX_VALUE + 1` manfiy); `long` 2^63 da. Ruby butun sonlari toshmaydi. O'ralishni (`((x + 2**31) % 2**32) - 2**31`) faqat yozilgan holat yetgan joyda ko'chiring.
- **Butun son bo'linishi** nol tomon yaxlitlaydi (`-7 / 2 == -3`); Ruby pastga (`-4`). `(a.fdiv(b)).truncate` yoki `a.quo(b).truncate` ishlating. `%` bo'linuvchi ishorasini oladi: `remainder` ishlating.
- **Yaxlitlash**: `Math.round(-2.5) == -2` (yarim +cheksizlik tomon); `RoundingMode.HALF_EVEN` bilan `BigDecimal` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **BigDecimal pul** -> Ruby `BigDecimal` (require "bigdecimal"); pul uchun hech qachon Float emas.
- **Satrlar**: `length()` JS kabi UTF-16 birliklarini sanaydi. `String.format("%.2f")` -> `format("%.2f")`. `equals` va `==`: Ruby `==` qiymatlarni taqqoslaydi.
- **Regex**: Java `\w` `UNICODE_CHARACTER_CLASS` bo'lmasa ASCII: Ruby bilan bir xil. `matches()` butun satrni chegaralaydi (`\A...\z`); `find()` bunday qilmaydi.
- **HashMap** iteratsiya tartibi belgilanmagan; `LinkedHashMap` Ruby hash'lari kabi kiritish tartibini saqlaydi; `TreeMap` saralangan (`sort.to_h`). Asl kod `HashMap` ishlatgan va yozilgan holat tartib ko'rsatgan joyda chiqarishdan oldin saralang.

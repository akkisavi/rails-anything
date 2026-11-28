---
title: "Java dan Spring Boot ke Ruby"
description: "Bagaimana konstruksi Java dan Spring Boot dipetakan ke Ruby dan Rails, serta jebakan yang membuat case terekam berbeda."
---

# Java dan Spring Boot ke Ruby

Recorder: adapter Java polyglot (javac + driver yang dibuat otomatis). Method `public static` dan
method public dari class stateless (tanpa field instance, tanpa argumen constructor, helper
`@Service`/`@Component` pada umumnya) bisa direkam; anotasi Spring dihapus untuk perekaman, dan jar
dependency di `target/dependency` (`mvn dependency:copy-dependencies`) dimasukkan ke classpath.
Class dengan dependency yang di-inject diperiksa lewat app record/replay.

## Spring ke Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + action controller, `render json:` |
| `@Controller` + template Thymeleaf | action controller + view ERB (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Exception `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` di `ApplicationController` dengan body dan status yang sama |
| `@Service` | service object di `app/services` |
| `@Entity` + `JpaRepository` | model ActiveRecord; derived query (`findByEmail`) -> `find_by(email:)`; `@Query` -> scope / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | generator autentikasi Rails + `before_action`; pertahankan hash bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | recurring job Solid Queue (`config/recurring.yml`) |
| Nama field Jackson (camelCase) | pertahankan key camelCase di `render json:` (`as_json` dengan transformasi key atau hash eksplisit) |

## Konstruksi

- **Error**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` atau error
  milik aplikasi; `NullPointerException` -> `NoMethodError` (port hanya jika ada case terekam yang
  menunjukkannya).
- **Optional** -> penanganan `nil`; `orElse(d)` -> `|| d` (atau `.nil? ? d : x` jika false adalah
  nilai yang sah).
- **Stream**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy`
  -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO** -> `Data.define` / `Struct` / class biasa dengan `attr_reader`.
- **Overload** -> argumen opsional atau keyword argument; periksa case terekam dari setiap overload.

## Jebakan

- **Integer overflow**: `int` wrap di 2^31 (`Integer.MAX_VALUE + 1` bernilai negatif); `long` di 2^63.
  Integer Ruby tidak pernah overflow. Port wrap-nya (`((x + 2**31) % 2**32) - 2**31`) hanya jika
  ada case terekam yang mencapainya.
- **Pembagian integer** memotong ke arah nol (`-7 / 2 == -3`); Ruby membulatkan ke bawah (`-4`).
  Gunakan `(a.fdiv(b)).truncate` atau `a.quo(b).truncate`. `%` mengikuti tanda yang dibagi: gunakan
  `remainder`.
- **Pembulatan**: `Math.round(-2.5) == -2` (setengah ke atas, ke arah +tak hingga); `BigDecimal`
  dengan `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Uang dengan BigDecimal** -> `BigDecimal` Ruby (require "bigdecimal"); jangan pernah Float untuk
  uang.
- **String**: `length()` menghitung unit UTF-16 seperti JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` vs `==`: `==` di Ruby membandingkan nilai.
- **Regex**: `\w` di Java hanya ASCII kecuali dengan `UNICODE_CHARACTER_CLASS`: sama seperti Ruby.
  `matches()` mencocokkan seluruh string (`\A...\z`); `find()` tidak.
- **HashMap** tidak menjamin urutan iterasi; `LinkedHashMap` mempertahankan urutan penyisipan seperti
  hash di Ruby; `TreeMap` terurut (`sort.to_h`). Urutkan sebelum output jika aplikasi asli memakai
  `HashMap` dan ada case terekam yang menunjukkan suatu urutan.

---
title: "Java we Spring Boot-dan Ruby-a"
description: "Java we Spring Boot konstruksiýalarynyň Ruby we Rails-e nähili gabat gelýändigi we ýazylan ýagdaýlardaky näziklikler."
---

# Java we Spring Boot-dan Ruby-a

Recorder: köp dilli Java adapteri (javac + döredilen driver). `public static` metodlary we ýagdaýsyz klaslaryň public metodlaryny (instance meýdanlary, constructor argumentleri ýok, adaty `@Service`/`@Component` helper'ler) ýazga alyp bolýar; ýazga almak üçin Spring annotation'lary aýrylýar we `target/dependency` içindäki dependency jar'lary (`mvn dependency:copy-dependencies`) classpath-a goşulýar. Inject edilen dependency'li klaslar programmany ýazga almak/gaýtadan işletmek arkaly barlanýar.

## Spring-den Rails-e

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + controller action, `render json:` |
| `@Controller` + Thymeleaf şablony | controller action + ERB view (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` istisnasy / `@ControllerAdvice` | `ApplicationController` içinde şol bir body we status bilen `rescue_from` |
| `@Service` | `app/services` içindäki service object |
| `@Entity` + `JpaRepository` | ActiveRecord model; emele gelen soraglar (`findByEmail`) -> `find_by(email:)`; `@Query` -> scope'lar / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails autentifikasiýa generatory + `before_action`; bcrypt hash'laryny saklaň |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue gaýtalanýan job'lary (`config/recurring.yml`) |
| Jackson meýdan atlary (camelCase) | `render json:` içinde camelCase açarlaryny saklaň (açar transformasiýasy bilen `as_json` ýa-da açyk hash'lar) |

## Konstruksiýalar

- **Ýalňyşlyklar**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` -> `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` ýa-da programmanyň öz ýalňyşlygy; `NullPointerException` -> `NoMethodError` (diňe ýazylan ýagdaý görkezse geçiriň).
- **Optional** -> `nil` bilen işlemek; `orElse(d)` -> `|| d` (false baha bolsa `.nil? ? d : x`).
- **Stream'ler**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO'lar** -> `Data.define` / `Struct` / `attr_reader`-li adaty klaslar.
- **Overload'lar** -> goşmaça ýa-da keyword argumentler; her overload-yň ýazylan ýagdaýlaryny barlaň.

## Näziklikler

- **Bütin san daşmagy**: `int` 2^31-de aýlanýar (`Integer.MAX_VALUE + 1` otrisatel); `long` 2^63-de. Ruby bütin sanlary daşmaýar. Aýlanmany (`((x + 2**31) % 2**32) - 2**31`) diňe ýazylan ýagdaý ýetende geçiriň.
- **Bütin san bölmesi** nola tarap tegeleýär (`-7 / 2 == -3`); Ruby aşak (`-4`). `(a.fdiv(b)).truncate` ýa-da `a.quo(b).truncate` ulanyň. `%` bölünijiniň alamatyny alýar: `remainder` ulanyň.
- **Tegelemek**: `Math.round(-2.5) == -2` (ýarym +tükeniksizlige tarap); `RoundingMode.HALF_EVEN` bilen `BigDecimal` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **BigDecimal pul** -> Ruby `BigDecimal` (require "bigdecimal"); pul üçin hiç haçan Float däl.
- **Setirler**: `length()` JS ýaly UTF-16 birliklerini sanaýar. `String.format("%.2f")` -> `format("%.2f")`. `equals` we `==`: Ruby `==` bahalary deňeşdirýär.
- **Regex**: Java `\w` `UNICODE_CHARACTER_CLASS` bolmasa ASCII: Ruby ýaly. `matches()` tutuş setiri çäklendirýär (`\A...\z`); `find()` beýle däl.
- **HashMap** iterasiýa tertibi kesgitlenmedik; `LinkedHashMap` Ruby hash'lary ýaly giriziliş tertibini saklaýar; `TreeMap` tertiplenen (`sort.to_h`). Asyl kod `HashMap` ulanyp, ýazylan ýagdaý tertip görkezende çykarmakdan öň tertipläň.

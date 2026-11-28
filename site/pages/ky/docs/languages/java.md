---
title: "Java жана Spring Boot'тон Rubyге"
description: "Java жана Spring Boot конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# Java жана Spring Boot'тон Rubyге

Жазгыч: көп тилдүү Java адаптери (javac жана түзүлгөн драйвер). `public static` методдору жана
абалы жок класстардын ачык методдору (экземпляр талаалары жана конструктор аргументтери жок кадимки
`@Service`/`@Component` жардамчылары) жазылат; Spring аннотациялары жазуу үчүн алынат жана
`target/dependency` ичиндеги көз карандылык jar'лары (`mvn dependency:copy-dependencies`) classpath'ка кошулат.
Инъекцияланган көз карандылыгы бар класстар тиркемени жазуу жана кайра ойнотуу аркылуу текшерилет.

## Spring'ден Railsке

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + controller action, `render json:` |
| `@Controller` + Thymeleaf шаблону | controller action + ERB view (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` катасы / `@ControllerAdvice` | ошол эле body жана статус менен `ApplicationController` ичиндеги `rescue_from` |
| `@Service` | `app/services` ичиндеги сервис объектиси |
| `@Entity` + `JpaRepository` | ActiveRecord модели; туунду сурамдар (`findByEmail`) -> `find_by(email:)`; `@Query` -> scope / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails аутентификация генератору + `before_action`; bcrypt хештерин сактаңыз |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue кайталануучу job'дору (`config/recurring.yml`) |
| Jackson талаа аттары (camelCase) | `render json:` ичинде camelCase ачкычтарын сактаңыз (ачкычты өзгөрткөн `as_json` же ачык hash) |

## Конструкциялар

- **Каталар**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` же тиркеменин
  өз катасы; `NullPointerException` -> `NoMethodError` (жазылган учур көрсөткөндө гана көчүрүңүз).
- **Optional** -> `nil` иштетүү; `orElse(d)` -> `|| d` (false маани болгондо `.nil? ? d : x`).
- **Stream'дер**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy`
  -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO** -> `Data.define` / `Struct` / `attr_reader` бар жөнөкөй класстар.
- **Overload'дор** -> кошумча же keyword аргументтери; ар бир overload'дун жазылган учурларын текшериңиз.

## Тузактар

- **Бүтүн сан ашып кетиши**: `int` 2^31де оролот (`Integer.MAX_VALUE + 1` терс); `long` 2^63тө.
  Ruby бүтүн сандары эч качан ашпайт. Оролууну (`((x + 2**31) % 2**32) - 2**31`) жазылган учур жеткенде гана көчүрүңүз.
- **Бүтүн санды бөлүү** нөлгө карай кесет (`-7 / 2 == -3`); Ruby төмөнгө тегеректейт (`-4`).
  `(a.fdiv(b)).truncate` же `a.quo(b).truncate` колдонуңуз. `%` бөлүнүүчүнүн белгисин алат: `remainder` колдонуңуз.
- **Тегеректөө**: `Math.round(-2.5) == -2` (жарымы оң чексиздикке); `BigDecimal` жана
  `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **BigDecimal акча** -> Ruby `BigDecimal` (require "bigdecimal"); акча үчүн Float эч качан эмес.
- **Саптар**: `length()` JS сыяктуу UTF-16 бирдиктерин санайт. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` жана `==`: Ruby `==` маанилерди салыштырат.
- **Regex**: `UNICODE_CHARACTER_CLASS` болбосо Java `\w` ASCII, Ruby сыяктуу. `matches()` бүт сапты
  (`\A...\z`) бекитет; `find()` жок.
- **HashMap** итерациясынын ирети аныкталган эмес; `LinkedHashMap` Ruby hash'тери сыяктуу киргизүү иретин сактайт;
  `TreeMap` иреттелген (`sort.to_h`). Түп нуска `HashMap` колдонуп, жазылган учур ирет көрсөткөн жерде чыгарардан мурда иреттеңиз.

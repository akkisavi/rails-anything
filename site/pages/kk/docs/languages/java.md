---
title: "Java және Spring Boot-тан Ruby-ге"
description: "Java және Spring Boot конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# Java және Spring Boot-тан Ruby-ге

Recorder: көптілді Java адаптері (javac + жасалған driver). `public static` әдістер мен күйсіз кластардың public әдістерін (instance өрістері және constructor аргументтері жоқ, әдеттегі `@Service`/`@Component` көмекшілері) жазуға болады; жазу үшін Spring аннотациялары алынып тасталады және `target/dependency` ішіндегі тәуелділік jar файлдары (`mvn dependency:copy-dependencies`) classpath-ке қосылады. Енгізілген тәуелділіктері бар кластар қолданбаны жазу/қайта ойнату арқылы тексеріледі.

## Spring-тен Rails-ке

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + controller action, `render json:` |
| `@Controller` + Thymeleaf шаблоны | controller action + ERB view (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` қатесі / `@ControllerAdvice` | бірдей body және статуспен `ApplicationController` ішіндегі `rescue_from` |
| `@Service` | `app/services` ішіндегі сервис объектісі |
| `@Entity` + `JpaRepository` | ActiveRecord моделі; туынды сұраулар (`findByEmail`) -> `find_by(email:)`; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails аутентификация генераторы + `before_action`; bcrypt хэштерін сақтаңыз |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue қайталанатын job-тары (`config/recurring.yml`) |
| Jackson өріс атаулары (camelCase) | `render json:` ішіндегі camelCase кілттерін сақтаңыз (кілтті түрлендіретін `as_json` немесе анық hash) |

## Конструкциялар

- **Қателер**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` -> `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` немесе қолданбаның өз қатесі; `NullPointerException` -> `NoMethodError` (тек жазылған жағдай көрсеткенде көшіріңіз).
- **Optional** -> `nil` өңдеу; `orElse(d)` -> `|| d` (false мән болғанда `.nil? ? d : x`).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO** -> `Data.define` / `Struct` / `attr_reader` бар қарапайым кластар.
- **Overload** -> қосымша немесе атаулы аргументтер; әр overload-тың жазылған жағдайларын тексеріңіз.

## Назар аударатын тұстар

- **Бүтін санның толып кетуі**: `int` 2^31-де (`Integer.MAX_VALUE + 1` теріс), `long` 2^63-те айналып өтеді. Ruby бүтін сандары толып кетпейді. Бұл әрекетті (`((x + 2**31) % 2**32) - 2**31`) тек жазылған жағдай оған жеткенде көшіріңіз.
- **Бүтін санды бөлу** нөлге қарай қысқартады (`-7 / 2 == -3`); Ruby төмен дөңгелектейді (`-4`). `(a.fdiv(b)).truncate` немесе `a.quo(b).truncate` қолданыңыз. `%` бөлінгіштің таңбасын алады: `remainder` қолданыңыз.
- **Дөңгелектеу**: `Math.round(-2.5) == -2` (жарты мән +шексіздікке қарай); `RoundingMode.HALF_EVEN` бар `BigDecimal` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **BigDecimal ақшасы** -> Ruby `BigDecimal` (require "bigdecimal"); ақша үшін ешқашан Float қолданбаңыз.
- **Жолдар**: `length()` JS сияқты UTF-16 бірліктерін санайды. `String.format("%.2f")` -> `format("%.2f")`. `equals` және `==`: Ruby `==` мәндерді салыстырады.
- **Regex**: `UNICODE_CHARACTER_CLASS` болмаса Java `\w` ASCII болып табылады: Ruby сияқты. `matches()` бүкіл жолды бекітеді (`\A...\z`); `find()` бекітпейді.
- **HashMap** итерациясының реті анықталмаған; `LinkedHashMap` Ruby hash сияқты енгізу ретін сақтайды; `TreeMap` сұрыпталған (`sort.to_h`). Түпнұсқа `HashMap` қолданған және жазылған жағдай ретті көрсеткен жерде шығыс алдында сұрыптаңыз.

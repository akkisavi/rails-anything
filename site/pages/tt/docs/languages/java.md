---
title: "Java һәм Spring Boot-тан Ruby-га"
description: "Java һәм Spring Boot конструкцияләренең Ruby һәм Rails-ка туры килүе һәм язылган очракларда аерма тудыручы үзенчәлекләр."
---

# Java һәм Spring Boot-тан Ruby-га

Recorder: күптелле Java адаптеры (javac + ясалган driver). `public static` методларны һәм халәтсез классларның public методларын (instance кырлары һәм constructor аргументлары булмаган, гадәти `@Service`/`@Component` ярдәмчеләре) яздырып була; яздыру өчен Spring аннотацияләре алына һәм `target/dependency` эчендәге бәйлелек jar файллары (`mvn dependency:copy-dependencies`) classpath-ка өстәлә. Кертелгән бәйлелекләре булган класслар кушымтаны яздыру/кабат уйнау аша тикшерелә.

## Spring-тан Rails-ка

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + controller action, `render json:` |
| `@Controller` + Thymeleaf шаблоны | controller action + ERB view (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` хатасы / `@ControllerAdvice` | бер үк body һәм статус белән `ApplicationController` эчендә `rescue_from` |
| `@Service` | `app/services` эчендә сервис объекты |
| `@Entity` + `JpaRepository` | ActiveRecord моделе; чыгарылган сораулар (`findByEmail`) -> `find_by(email:)`; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails аутентификация генераторы + `before_action`; bcrypt хэшларын саклагыз |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue кабатланучы job-лары (`config/recurring.yml`) |
| Jackson кыр исемнәре (camelCase) | `render json:` эчендә camelCase ачкычларын саклагыз (ачкыч үзгәртүле `as_json` яки ачык hash-лар) |

## Конструкцияләр

- **Хаталар**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` -> `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` яки кушымтаның үз хатасы; `NullPointerException` -> `NoMethodError` (язылган очрак күрсәткәндә генә күчерегез).
- **Optional** -> `nil` эшкәртү; `orElse(d)` -> `|| d` (false кыйммәт булганда `.nil? ? d : x`).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO** -> `Data.define` / `Struct` / `attr_reader` булган гади класслар.
- **Overload** -> өстәмә яки исемле аргументлар; һәр overload-ның язылган очракларын тикшерегез.

## Игътибар ителәсе үзенчәлекләр

- **Бөтен сан ташуы**: `int` 2^31-дә (`Integer.MAX_VALUE + 1` тискәре), `long` 2^63-тә әйләнеп чыга. Ruby бөтен саннары ташмый. Бу тәртипне (`((x + 2**31) % 2**32) - 2**31`) язылган очрак аңа җиткәндә генә күчерегез.
- **Бөтен саннарны бүлү** нульгә таба кисә (`-7 / 2 == -3`); Ruby аска түгәрәкли (`-4`). `(a.fdiv(b)).truncate` яки `a.quo(b).truncate` кулланыгыз. `%` бүленүченең тамгасын ала: `remainder` кулланыгыз.
- **Түгәрәкләү**: `Math.round(-2.5) == -2` (ярты кыйммәтләр +чиксезлеккә таба); `RoundingMode.HALF_EVEN` белән `BigDecimal` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **BigDecimal акчасы** -> Ruby `BigDecimal` (require "bigdecimal"); акча өчен беркайчан Float кулланмагыз.
- **Юллар**: `length()` JS кебек UTF-16 берәмлекләрен саный. `String.format("%.2f")` -> `format("%.2f")`. `equals` һәм `==`: Ruby `==` кыйммәтләрне чагыштыра.
- **Regex**: `UNICODE_CHARACTER_CLASS` булмаса Java `\w` ASCII: Ruby кебек. `matches()` бөтен юлны беркетә (`\A...\z`); `find()` беркетми.
- **HashMap** итерациясе тәртибе билгеләнмәгән; `LinkedHashMap` Ruby hash кебек кертү тәртибен саклый; `TreeMap` сортланган (`sort.to_h`). Оригинал `HashMap` кулланганда һәм язылган очрак тәртип күрсәткәндә чыгару алдыннан сортлагыз.

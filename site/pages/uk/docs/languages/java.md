---
title: "З Java і Spring Boot на Ruby"
description: "Як конструкції Java і Spring Boot відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# З Java і Spring Boot на Ruby

Рекордер: поліглотний адаптер Java (javac + згенерований драйвер). Записувати можна методи
`public static` і публічні методи класів без стану (без полів екземпляра, без аргументів
конструктора, типові хелпери `@Service`/`@Component`); анотації Spring для запису прибираються, а
jar-залежності з `target/dependency` (`mvn dependency:copy-dependencies`) додаються в classpath.
Класи з впровадженими залежностями перевіряються через app record/replay.

## Зі Spring на Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + дія контролера, `render json:` |
| `@Controller` + шаблон Thymeleaf | дія контролера + ERB-представлення (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Виняток з `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` в `ApplicationController` з тим самим тілом і статусом |
| `@Service` | сервісний об'єкт в `app/services` |
| `@Entity` + `JpaRepository` | модель ActiveRecord; похідні запити (`findByEmail`) -> `find_by(email:)`; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Генератор автентифікації Rails + `before_action`; зберігайте хеші bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Повторювані завдання Solid Queue (`config/recurring.yml`) |
| Імена полів Jackson (camelCase) | залиште ключі в camelCase у `render json:` (`as_json` з перетворенням ключів або явні хеші) |

## Конструкції

- **Помилки**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` або власна
  помилка застосунку; `NullPointerException` -> `NoMethodError` (портуйте лише тоді, коли його
  показує записаний кейс).
- **Optional** -> обробка `nil`; `orElse(d)` -> `|| d` (або `.nil? ? d : x`, коли false — допустиме значення).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy`
  -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Records / POJO** -> `Data.define` / `Struct` / звичайні класи з `attr_reader`.
- **Перевантаження** -> необов'язкові або іменовані аргументи; перевірте записані кейси кожного
  перевантаження.

## Пастки

- **Переповнення цілих**: `int` загортається на 2^31 (`Integer.MAX_VALUE + 1` від'ємне); `long` — на 2^63.
  Цілі в Ruby ніколи не переповнюються. Портуйте загортання (`((x + 2**31) % 2**32) - 2**31`) лише там,
  де до нього доходить записаний кейс.
- **Ціле ділення** відкидає дробову частину в бік нуля (`-7 / 2 == -3`); Ruby округлює вниз (`-4`).
  Використовуйте `(a.fdiv(b)).truncate` або `a.quo(b).truncate`. `%` бере знак діленого: використовуйте `remainder`.
- **Округлення**: `Math.round(-2.5) == -2` (половина вгору, до +нескінченності); `BigDecimal` з
  `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Гроші в BigDecimal** -> `BigDecimal` у Ruby (require "bigdecimal"); ніколи не Float для грошей.
- **Рядки**: `length()` рахує одиниці UTF-16, як у JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` проти `==`: `==` у Ruby порівнює значення.
- **Регулярні вирази**: `\w` у Java — ASCII, якщо немає `UNICODE_CHARACTER_CLASS`: так само, як у Ruby.
  `matches()` прив'язується до всього рядка (`\A...\z`); `find()` — ні.
- **HashMap**: порядок перебору не визначено; `LinkedHashMap` зберігає порядок вставлення, як хеші в Ruby;
  `TreeMap` відсортований (`sort.to_h`). Сортуйте перед виводом там, де оригінал використовував
  `HashMap`, а записаний кейс показує певний порядок.

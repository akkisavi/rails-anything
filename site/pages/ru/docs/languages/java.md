---
title: "С Java и Spring Boot на Ruby"
description: "Как конструкции Java и Spring Boot переносятся на Ruby и Rails, и ловушки, из-за которых записанные кейсы расходятся."
---

# С Java и Spring Boot на Ruby

Рекордер: полиглотный адаптер Java (javac + сгенерированный драйвер). Записывать можно методы
`public static` и публичные методы классов без состояния (без полей экземпляра, без аргументов
конструктора — типичные хелперы `@Service`/`@Component`); аннотации Spring на время записи
удаляются, а jar-зависимости из `target/dependency` (`mvn dependency:copy-dependencies`) добавляются в
classpath. Классы с внедрёнными зависимостями проверяются через app record/replay.

## Со Spring на Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + действие контроллера, `render json:` |
| `@Controller` + шаблон Thymeleaf | действие контроллера + представление ERB (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Исключение с `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` в `ApplicationController` с тем же телом и статусом |
| `@Service` | сервисный объект в `app/services` |
| `@Entity` + `JpaRepository` | модель ActiveRecord; производные запросы (`findByEmail`) -> `find_by(email:)`; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Генератор аутентификации Rails + `before_action`; сохраняйте хеши bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Периодические задачи Solid Queue (`config/recurring.yml`) |
| Имена полей Jackson (camelCase) | сохраняйте ключи в camelCase в `render json:` (`as_json` с преобразованием ключей или явные хеши) |

## Конструкции

- **Ошибки**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` или собственная
  ошибка приложения; `NullPointerException` -> `NoMethodError` (переносите, только если это показывает записанный кейс).
- **Optional** -> обработка `nil`; `orElse(d)` -> `|| d` (или `.nil? ? d : x`, когда false — допустимое значение).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy`
  -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Records / POJO** -> `Data.define` / `Struct` / обычные классы с `attr_reader`.
- **Перегрузки** -> необязательные или именованные аргументы; проверяйте записанные кейсы каждой перегрузки.

## Ловушки

- **Переполнение целых чисел**: `int` переполняется по кругу на 2^31 (`Integer.MAX_VALUE + 1` отрицательно); `long` — на 2^63.
  Целые числа в Ruby никогда не переполняются. Переносите это поведение (`((x + 2**31) % 2**32) - 2**31`) только там,
  где до него доходит записанный кейс.
- **Целочисленное деление** отбрасывает дробную часть к нулю (`-7 / 2 == -3`); Ruby округляет вниз (`-4`). Используйте
  `(a.fdiv(b)).truncate` или `a.quo(b).truncate`. `%` берёт знак делимого: используйте `remainder`.
- **Округление**: `Math.round(-2.5) == -2` (половина вверх, к +бесконечности); `BigDecimal` с
  `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Деньги в BigDecimal** -> `BigDecimal` в Ruby (require "bigdecimal"); никогда не используйте Float для денег.
- **Строки**: `length()` считает единицы UTF-16, как в JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` против `==`: в Ruby `==` сравнивает значения.
- **Регулярные выражения**: `\w` в Java — только ASCII, если нет `UNICODE_CHARACTER_CLASS`, как и в Ruby. `matches()` привязывается
  ко всей строке (`\A...\z`); `find()` — нет.
- Порядок перебора **HashMap** не определён; `LinkedHashMap` сохраняет порядок вставки, как хеши Ruby;
  `TreeMap` отсортирован (`sort.to_h`). Сортируйте перед выводом там, где оригинал использовал `HashMap`, а
  записанный кейс показывает порядок.

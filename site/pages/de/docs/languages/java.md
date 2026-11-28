---
title: "Von Java und Spring Boot nach Ruby"
description: "Wie Java- und Spring-Boot-Konstrukte auf Ruby und Rails abgebildet werden, und die Fallstricke, durch die aufgezeichnete Fälle abweichen."
---

# Von Java und Spring Boot nach Ruby

Recorder: der polyglotte Java-Adapter (javac + ein generierter Treiber). Aufzeichnen lassen sich
`public static`-Methoden und öffentliche Methoden zustandsloser Klassen (keine Instanzfelder, keine
Konstruktorargumente, typische `@Service`/`@Component`-Helper); Spring-Annotationen werden für die
Aufzeichnung entfernt, und Dependency-JARs in `target/dependency`
(`mvn dependency:copy-dependencies`) kommen in den Classpath. Klassen mit injizierten
Abhängigkeiten werden über app record/replay geprüft.

## Von Spring zu Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + Controller-Action, `render json:` |
| `@Controller` + Thymeleaf-Template | Controller-Action + ERB-View (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)`-Exception / `@ControllerAdvice` | `rescue_from` im `ApplicationController` mit demselben Body und Status |
| `@Service` | Service-Objekt in `app/services` |
| `@Entity` + `JpaRepository` | ActiveRecord-Model; abgeleitete Queries (`findByEmail`) -> `find_by(email:)`; `@Query` -> Scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails-Authentication-Generator + `before_action`; bcrypt-Hashes beibehalten |
| `application.properties` / `@Value` | `config/*.yml`, Credentials, `ENV.fetch` |
| `@Scheduled` | wiederkehrende Jobs in Solid Queue (`config/recurring.yml`) |
| Jackson-Feldnamen (camelCase) | camelCase-Keys in `render json:` beibehalten (`as_json` mit Key-Transformation oder explizite Hashes) |

## Konstrukte

- **Fehler**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` oder der
  eigene Fehler der App; `NullPointerException` -> `NoMethodError` (nur portieren, wenn ein
  aufgezeichneter Fall ihn zeigt).
- **Optional** -> `nil`-Behandlung; `orElse(d)` -> `|| d` (oder `.nil? ? d : x`, wenn false ein
  gültiger Wert ist).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`;
  `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`;
  `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Records / POJOs** -> `Data.define` / `Struct` / einfache Klassen mit `attr_reader`.
- **Overloads** -> optionale oder Keyword-Argumente; prüfe die aufgezeichneten Fälle jedes
  Overloads.

## Fallstricke

- **Integer-Overflow**: `int` wrappt bei 2^31 (`Integer.MAX_VALUE + 1` ist negativ); `long` bei
  2^63. Ruby-Integer laufen nie über. Portiere den Wrap (`((x + 2**31) % 2**32) - 2**31`) nur, wo
  ein aufgezeichneter Fall ihn erreicht.
- **Ganzzahldivision** schneidet Richtung null ab (`-7 / 2 == -3`); Ruby rundet ab (`-4`). Nutze
  `(a.fdiv(b)).truncate` oder `a.quo(b).truncate`. `%` übernimmt das Vorzeichen des Dividenden:
  Nutze `remainder`.
- **Runden**: `Math.round(-2.5) == -2` (Hälfte aufwärts Richtung +unendlich); `BigDecimal` mit
  `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Geldbeträge in BigDecimal** -> Rubys `BigDecimal` (require "bigdecimal"); nie Float für Geld.
- **Strings**: `length()` zählt UTF-16-Units wie JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` vs. `==`: Rubys `==` vergleicht Werte.
- **Regex**: Javas `\w` ist ASCII, außer mit `UNICODE_CHARACTER_CLASS`: wie in Ruby. `matches()`
  verankert den ganzen String (`\A...\z`); `find()` nicht.
- **HashMap**: Die Iterationsreihenfolge ist nicht festgelegt; `LinkedHashMap` behält die
  Einfügereihenfolge wie Ruby-Hashes; `TreeMap` ist sortiert (`sort.to_h`). Sortiere vor der
  Ausgabe, wo das Original `HashMap` verwendet hat und ein aufgezeichneter Fall eine Reihenfolge
  zeigt.

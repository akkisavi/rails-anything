---
title: "Da Java e Spring Boot a Ruby"
description: "Come i costrutti di Java e Spring Boot si mappano su Ruby e Rails, e le trappole che fanno divergere i casi registrati."
---

# Da Java e Spring Boot a Ruby

Recorder: l'adapter poliglotta per Java (javac + un driver generato). Sono registrabili i metodi
`public static` e i metodi pubblici delle classi stateless (nessun campo di istanza, nessun
argomento nel costruttore, i tipici helper `@Service`/`@Component`); le annotation di Spring vengono
rimosse per la registrazione, e i jar delle dipendenze in `target/dependency`
(`mvn dependency:copy-dependencies`) finiscono nel classpath. Le classi con dipendenze iniettate
vengono verificate tramite app record/replay.

## Da Spring a Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + action del controller, `render json:` |
| `@Controller` + template Thymeleaf | action del controller + view ERB (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Eccezione `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` in `ApplicationController` con lo stesso body e lo stesso status |
| `@Service` | service object in `app/services` |
| `@Entity` + `JpaRepository` | model ActiveRecord; query derivate (`findByEmail`) -> `find_by(email:)`; `@Query` -> scope / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | generatore di autenticazione di Rails + `before_action`; mantieni gli hash bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | job ricorrenti di Solid Queue (`config/recurring.yml`) |
| Nomi dei campi di Jackson (camelCase) | mantieni le chiavi in camelCase in `render json:` (`as_json` con una trasformazione delle chiavi o hash espliciti) |

## Costrutti

- **Errori**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` o l'errore
  dell'app; `NullPointerException` -> `NoMethodError` (portalo solo quando un caso registrato lo mostra).
- **Optional** -> gestione di `nil`; `orElse(d)` -> `|| d` (o `.nil? ? d : x` quando false è un valore).
- **Stream**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy`
  -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO** -> `Data.define` / `Struct` / classi semplici con `attr_reader`.
- **Overload** -> argomenti opzionali o keyword argument; controlla i casi registrati di ogni overload.

## Trappole

- **Overflow degli interi**: `int` fa wrap-around a 2^31 (`Integer.MAX_VALUE + 1` è negativo); `long` a 2^63.
  Gli interi di Ruby non vanno mai in overflow. Porta il wrap-around (`((x + 2**31) % 2**32) - 2**31`)
  solo dove un caso registrato lo raggiunge.
- La **divisione intera** tronca verso zero (`-7 / 2 == -3`); Ruby arrotonda per difetto (`-4`). Usa
  `(a.fdiv(b)).truncate` o `a.quo(b).truncate`. `%` prende il segno del dividendo: usa `remainder`.
- **Arrotondamento**: `Math.round(-2.5) == -2` (metà verso +infinito); `BigDecimal` con
  `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Importi in BigDecimal** -> `BigDecimal` di Ruby (require "bigdecimal"); mai Float per i soldi.
- **Stringhe**: `length()` conta le unità UTF-16 come JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` vs `==`: in Ruby `==` confronta i valori.
- **Regex**: in Java `\w` è ASCII se non c'è `UNICODE_CHARACTER_CLASS`: come in Ruby. `matches()`
  ancora l'intera stringa (`\A...\z`); `find()` no.
- L'ordine di iterazione di **HashMap** non è specificato; `LinkedHashMap` mantiene l'ordine di
  inserimento come gli hash di Ruby; `TreeMap` è ordinata (`sort.to_h`). Ordina prima dell'output
  dove l'originale usava `HashMap` e un caso registrato mostra un ordine.

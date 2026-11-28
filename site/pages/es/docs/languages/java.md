---
title: "De Java y Spring Boot a Ruby"
description: "Cómo se traducen las construcciones de Java y Spring Boot a Ruby y Rails, y las trampas que hacen que los casos grabados difieran."
---

# De Java y Spring Boot a Ruby

Recorder: el adaptador políglota de Java (javac + un driver generado). Se pueden grabar los métodos
`public static` y los métodos públicos de clases sin estado (sin campos de instancia ni argumentos
en el constructor, los típicos helpers `@Service`/`@Component`); las anotaciones de Spring se
eliminan para la grabación, y los jars de dependencias de `target/dependency`
(`mvn dependency:copy-dependencies`) se añaden al classpath. Las clases con dependencias inyectadas
se comprueban mediante el record/replay de la app.

## De Spring a Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + acción de controlador, `render json:` |
| `@Controller` + plantilla Thymeleaf | acción de controlador + vista ERB (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Excepción con `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` en `ApplicationController` con el mismo cuerpo y el mismo estado |
| `@Service` | service object en `app/services` |
| `@Entity` + `JpaRepository` | modelo de ActiveRecord; consultas derivadas (`findByEmail`) -> `find_by(email:)`; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | generador de autenticación de Rails + `before_action`; conserva los hashes bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | jobs recurrentes de Solid Queue (`config/recurring.yml`) |
| Nombres de campo de Jackson (camelCase) | conserva las claves en camelCase en `render json:` (`as_json` con una transformación de claves o hashes explícitos) |

## Construcciones

- **Errores**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` o el error
  propio de la app; `NullPointerException` -> `NoMethodError` (pórtalo solo cuando un caso grabado
  lo muestre).
- **Optional** -> manejo de `nil`; `orElse(d)` -> `|| d` (o `.nil? ? d : x` cuando false es un valor).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy`
  -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Records / POJOs** -> `Data.define` / `Struct` / clases normales con `attr_reader`.
- **Sobrecargas** -> argumentos opcionales o keyword arguments; revisa los casos grabados de cada
  sobrecarga.

## Trampas

- **Desbordamiento de enteros**: `int` da la vuelta en 2^31 (`Integer.MAX_VALUE + 1` es negativo);
  `long`, en 2^63. Los enteros de Ruby nunca desbordan. Porta ese desbordamiento
  (`((x + 2**31) % 2**32) - 2**31`) solo donde un caso grabado llegue a él.
- **La división entera** trunca hacia cero (`-7 / 2 == -3`); Ruby redondea hacia abajo (`-4`). Usa
  `(a.fdiv(b)).truncate` o `a.quo(b).truncate`. `%` toma el signo del dividendo: usa `remainder`.
- **Redondeo**: `Math.round(-2.5) == -2` (la mitad hacia arriba, hacia +infinito); `BigDecimal` con
  `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Dinero con BigDecimal** -> `BigDecimal` de Ruby (require "bigdecimal"); nunca Float para dinero.
- **Strings**: `length()` cuenta unidades UTF-16, como JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` frente a `==`: en Ruby `==` compara valores.
- **Regex**: en Java `\w` es ASCII salvo con `UNICODE_CHARACTER_CLASS`: igual que en Ruby.
  `matches()` ancla el string completo (`\A...\z`); `find()` no.
- **HashMap** tiene un orden de iteración no especificado; `LinkedHashMap` conserva el orden de
  inserción, como los hashes de Ruby; `TreeMap` está ordenado (`sort.to_h`). Ordena antes de la
  salida donde el original usara `HashMap` y un caso grabado muestre un orden.

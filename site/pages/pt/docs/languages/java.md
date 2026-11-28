---
title: "De Java e Spring Boot para Ruby"
description: "Como as construções de Java e Spring Boot se traduzem em Ruby e Rails, e as armadilhas que fazem os casos gravados divergirem."
---

# De Java e Spring Boot para Ruby

Recorder: o adapter poliglota de Java (javac + um driver gerado). Métodos `public static` e
métodos públicos de classes sem estado (sem campos de instância, sem argumentos no construtor, os
típicos helpers `@Service`/`@Component`) podem ser gravados; as anotações do Spring são removidas para
a gravação, e os jars de dependências em `target/dependency` (`mvn dependency:copy-dependencies`) vão
para o classpath. Classes com dependências injetadas são verificadas pelo app record/replay.

## Do Spring para o Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + action do controller, `render json:` |
| `@Controller` + template Thymeleaf | action do controller + view ERB (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Exceção com `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` no `ApplicationController` com o mesmo corpo e status |
| `@Service` | service object em `app/services` |
| `@Entity` + `JpaRepository` | model ActiveRecord; queries derivadas (`findByEmail`) -> `find_by(email:)`; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | gerador de autenticação do Rails + `before_action`; mantenha os hashes bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | jobs recorrentes do Solid Queue (`config/recurring.yml`) |
| Nomes de campo do Jackson (camelCase) | mantenha as chaves em camelCase no `render json:` (`as_json` com transformação de chaves ou hashes explícitos) |

## Construções

- **Erros**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` ou o erro da
  própria aplicação; `NullPointerException` -> `NoMethodError` (porte-o só quando um caso gravado o
  mostrar).
- **Optional** -> tratamento de `nil`; `orElse(d)` -> `|| d` (ou `.nil? ? d : x` quando false é um valor).
- **Streams**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy`
  -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Records / POJOs** -> `Data.define` / `Struct` / classes simples com `attr_reader`.
- **Sobrecargas** -> argumentos opcionais ou keyword arguments; confira os casos gravados de cada
  sobrecarga.

## Armadilhas

- **Overflow de inteiros**: `int` dá a volta em 2^31 (`Integer.MAX_VALUE + 1` é negativo); `long`, em
  2^63. Os inteiros do Ruby nunca estouram. Porte a volta (`((x + 2**31) % 2**32) - 2**31`) só onde um
  caso gravado chegar a ela.
- **Divisão inteira** trunca em direção a zero (`-7 / 2 == -3`); o Ruby arredonda para baixo (`-4`). Use
  `(a.fdiv(b)).truncate` ou `a.quo(b).truncate`. `%` segue o sinal do dividendo: use `remainder`.
- **Arredondamento**: `Math.round(-2.5) == -2` (metade para cima, em direção a +infinito); `BigDecimal`
  com `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Dinheiro em BigDecimal** -> `BigDecimal` do Ruby (require "bigdecimal"); nunca Float para dinheiro.
- **Strings**: `length()` conta unidades UTF-16, como em JS. `String.format("%.2f")` -> `format("%.2f")`.
  `equals` vs `==`: o `==` do Ruby compara valores.
- **Regex**: o `\w` do Java é ASCII, a menos que se use `UNICODE_CHARACTER_CLASS`: igual ao Ruby.
  `matches()` ancora a string inteira (`\A...\z`); `find()` não.
- **HashMap** tem ordem de iteração não especificada; `LinkedHashMap` mantém a ordem de inserção, como os
  hashes do Ruby; `TreeMap` é ordenado (`sort.to_h`). Ordene antes da saída onde o original usava
  `HashMap` e um caso gravado mostra uma ordem.

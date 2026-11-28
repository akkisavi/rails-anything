---
title: "Java ve Spring Boot'tan Ruby'ye"
description: "Java ve Spring Boot yapıları Ruby ve Rails'e nasıl eşlenir ve kaydedilen vakaların farklı çıkmasına hangi tuzaklar yol açar."
---

# Java ve Spring Boot'tan Ruby'ye

Recorder: polyglot Java adapter'ı (javac + üretilen bir driver). `public static` metotlar ve
stateless class'ların public metotları (instance field'ı ve constructor argümanı olmayan, tipik
`@Service`/`@Component` yardımcıları) kaydedilebilir; kayıt için Spring annotation'ları
kaldırılır ve `target/dependency` içindeki bağımlılık jar'ları
(`mvn dependency:copy-dependencies`) classpath'e eklenir. Inject edilen bağımlılıkları olan
class'lar app record/replay ile kontrol edilir.

## Spring'den Rails'e

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + controller action'ı, `render json:` |
| `@Controller` + Thymeleaf template'i | controller action'ı + ERB view (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` exception'ı / `@ControllerAdvice` | Aynı body ve status ile `ApplicationController` içinde `rescue_from` |
| `@Service` | `app/services` içinde service object |
| `@Entity` + `JpaRepository` | ActiveRecord model'i; türetilmiş sorgular (`findByEmail`) -> `find_by(email:)`; `@Query` -> scope'lar / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails authentication generator'ı + `before_action`; bcrypt hash'lerini koru |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue recurring job'ları (`config/recurring.yml`) |
| Jackson alan adları (camelCase) | `render json:` içinde camelCase anahtarları koru (anahtar dönüşümlü `as_json` ya da açık hash'ler) |

## Yapılar

- **Hatalar**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` ->
  `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` ya da
  uygulamanın kendi hatası; `NullPointerException` -> `NoMethodError` (yalnızca kaydedilen bir vaka
  gösteriyorsa port et).
- **Optional** -> `nil` kontrolü; `orElse(d)` -> `|| d` (false bir değer olduğunda
  `.nil? ? d : x`).
- **Stream'ler**: `stream().filter().map().collect(toList())` -> `select.map`;
  `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`;
  `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record'lar / POJO'lar** -> `Data.define` / `Struct` / `attr_reader` içeren düz class'lar.
- **Overload'lar** -> opsiyonel ya da keyword argümanlar; her overload'un kaydedilen vakalarını
  kontrol et.

## Tuzaklar

- **Tam sayı taşması**: `int` 2^31'de başa sarar (`Integer.MAX_VALUE + 1` negatiftir); `long`
  2^63'te. Ruby tam sayıları asla taşmaz. Başa sarmayı (`((x + 2**31) % 2**32) - 2**31`) yalnızca
  kaydedilen bir vakanın ulaştığı yerde port et.
- **Tam sayı bölmesi** sıfıra doğru keser (`-7 / 2 == -3`); Ruby aşağı yuvarlar (`-4`).
  `(a.fdiv(b)).truncate` ya da `a.quo(b).truncate` kullan. `%` bölünenin işaretini alır:
  `remainder` kullan.
- **Yuvarlama**: `Math.round(-2.5) == -2` (yarım değer yukarı, +sonsuza doğru);
  `RoundingMode.HALF_EVEN` ile `BigDecimal` -> `round(half: :even)`; `HALF_UP` ->
  `round(half: :up)`.
- **BigDecimal ile para** -> Ruby `BigDecimal` (require "bigdecimal"); para için asla Float.
- **String'ler**: `length()`, JS gibi UTF-16 birimlerini sayar. `String.format("%.2f")` ->
  `format("%.2f")`. `equals` ve `==`: Ruby'de `==` değerleri karşılaştırır.
- **Regex**: Java'da `\w`, `UNICODE_CHARACTER_CLASS` yoksa ASCII'dir: Ruby ile aynı. `matches()`
  tüm string'e sabitlenir (`\A...\z`); `find()` sabitlenmez.
- **HashMap** iterasyon sırası belirsizdir; `LinkedHashMap`, Ruby hash'leri gibi ekleme sırasını
  korur; `TreeMap` sıralıdır (`sort.to_h`). Orijinalin `HashMap` kullandığı ve kaydedilen bir
  vakanın bir sıra gösterdiği yerlerde çıktıdan önce sırala.

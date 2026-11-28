---
title: "De Java et Spring Boot vers Ruby"
description: "Comment les constructions Java et Spring Boot se traduisent en Ruby et Rails, et les pièges qui font diverger les cas enregistrés."
---

# De Java et Spring Boot vers Ruby

Recorder : l'adaptateur Java polyglotte (javac + un driver généré). Les méthodes `public static` et
les méthodes publiques des classes sans état (sans champ d'instance ni argument de constructeur,
les helpers `@Service`/`@Component` typiques) peuvent être enregistrées ; les annotations Spring
sont retirées pour l'enregistrement, et les jars de dépendances présents dans `target/dependency`
(`mvn dependency:copy-dependencies`) sont ajoutés au classpath. Les classes avec des dépendances
injectées sont vérifiées via app record/replay.

## De Spring vers Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + action de contrôleur, `render json:` |
| `@Controller` + template Thymeleaf | action de contrôleur + vue ERB (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Exception `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` dans `ApplicationController` avec le même corps et le même statut |
| `@Service` | service object dans `app/services` |
| `@Entity` + `JpaRepository` | modèle ActiveRecord ; requêtes dérivées (`findByEmail`) -> `find_by(email:)` ; `@Query` -> scopes / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | générateur d'authentification de Rails + `before_action` ; conservez les hashes bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | jobs récurrents Solid Queue (`config/recurring.yml`) |
| Noms de champs Jackson (camelCase) | conservez les clés en camelCase dans `render json:` (`as_json` avec une transformation des clés ou des hashes explicites) |

## Constructions

- **Erreurs** : `IllegalArgumentException` -> `ArgumentError` ; `IllegalStateException` ->
  `RuntimeError` ; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` ou l'erreur
  propre à l'application ; `NullPointerException` -> `NoMethodError` (ne le portez que si un cas
  enregistré le montre).
- **Optional** -> gestion de `nil` ; `orElse(d)` -> `|| d` (ou `.nil? ? d : x` quand false est une
  valeur valide).
- **Streams** : `stream().filter().map().collect(toList())` -> `select.map` ; `Collectors.groupingBy`
  -> `group_by` ; `joining(", ")` -> `join(", ")` ; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Records / POJO** -> `Data.define` / `Struct` / classes simples avec `attr_reader`.
- **Surcharges** -> arguments optionnels ou nommés ; vérifiez les cas enregistrés de chaque
  surcharge.

## Pièges

- **Débordement d'entier** : `int` boucle à 2^31 (`Integer.MAX_VALUE + 1` est négatif) ; `long` à
  2^63. Les entiers Ruby ne débordent jamais. Ne portez le bouclage
  (`((x + 2**31) % 2**32) - 2**31`) que là où un cas enregistré l'atteint.
- **Division entière** : elle tronque vers zéro (`-7 / 2 == -3`) ; Ruby arrondit vers le bas (`-4`).
  Utilisez `(a.fdiv(b)).truncate` ou `a.quo(b).truncate`. `%` prend le signe du dividende :
  utilisez `remainder`.
- **Arrondi** : `Math.round(-2.5) == -2` (moitié vers +infini) ; `BigDecimal` avec
  `RoundingMode.HALF_EVEN` -> `round(half: :even)` ; `HALF_UP` -> `round(half: :up)`.
- **Montants en BigDecimal** -> `BigDecimal` en Ruby (require "bigdecimal") ; jamais de Float pour
  de l'argent.
- **Chaînes** : `length()` compte des unités UTF-16, comme en JS. `String.format("%.2f")` ->
  `format("%.2f")`. `equals` et `==` : en Ruby, `==` compare les valeurs.
- **Regex** : en Java, `\w` est ASCII sauf avec `UNICODE_CHARACTER_CLASS` : comme en Ruby.
  `matches()` s'ancre sur toute la chaîne (`\A...\z`) ; `find()` non.
- **HashMap** : l'ordre d'itération n'est pas spécifié ; `LinkedHashMap` conserve l'ordre
  d'insertion comme les hashes Ruby ; `TreeMap` est trié (`sort.to_h`). Triez avant la sortie là où
  l'original utilisait une `HashMap` et où un cas enregistré montre un ordre.

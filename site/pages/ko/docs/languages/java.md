---
title: "Java와 Spring Boot에서 Ruby로"
description: "Java와 Spring Boot 구문이 Ruby와 Rails에 어떻게 대응하는지, 그리고 기록된 케이스를 어긋나게 만드는 함정."
---

# Java와 Spring Boot에서 Ruby로

Recorder: polyglot Java 어댑터(javac + 생성된 드라이버). `public static` 메서드와 상태 없는 클래스
(인스턴스 필드도, 생성자 인자도 없는 일반적인 `@Service`/`@Component` 헬퍼)의 public 메서드를 기록할
수 있습니다. 기록할 때는 Spring 어노테이션을 제거하고, `target/dependency`의 의존성 jar
(`mvn dependency:copy-dependencies`)를 클래스패스에 추가합니다. 의존성을 주입받는 클래스는 app
record/replay로 검증합니다.

## Spring에서 Rails로

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + 컨트롤러 액션, `render json:` |
| `@Controller` + Thymeleaf 템플릿 | 컨트롤러 액션 + ERB 뷰(frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` 예외 / `@ControllerAdvice` | `ApplicationController`에서 같은 본문과 상태 코드로 `rescue_from` |
| `@Service` | `app/services`의 서비스 객체 |
| `@Entity` + `JpaRepository` | ActiveRecord 모델. 파생 쿼리(`findByEmail`) -> `find_by(email:)`, `@Query` -> 스코프 / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation(`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | Rails 인증 제너레이터 + `before_action`. bcrypt 해시는 그대로 유지 |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | Solid Queue 반복 작업(`config/recurring.yml`) |
| Jackson 필드 이름(camelCase) | `render json:`에서 camelCase 키 유지(키 변환을 적용한 `as_json` 또는 명시적인 해시) |

## 구문

- **에러**: `IllegalArgumentException` -> `ArgumentError`, `IllegalStateException` ->
  `RuntimeError`, `NoSuchElementException`(`Optional.get`, `orElseThrow`) -> `KeyError` 또는 앱 자체의
  에러, `NullPointerException` -> `NoMethodError`(기록된 케이스에 나타날 때만 포팅).
- **Optional** -> `nil` 처리. `orElse(d)` -> `|| d`(false가 유효한 값이라면 `.nil? ? d : x`).
- **스트림**: `stream().filter().map().collect(toList())` -> `select.map`, `Collectors.groupingBy`
  -> `group_by`, `joining(", ")` -> `join(", ")`, `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO** -> `Data.define` / `Struct` / `attr_reader`를 쓰는 일반 클래스.
- **오버로드** -> 선택 인자나 키워드 인자. 모든 오버로드의 기록된 케이스를 확인하세요.

## 함정

- **정수 오버플로**: `int`는 2^31에서 순환하고(`Integer.MAX_VALUE + 1`은 음수), `long`은 2^63에서
  순환합니다. Ruby 정수는 절대 오버플로하지 않습니다. 기록된 케이스가 그 지점에 도달할 때만 순환
  (`((x + 2**31) % 2**32) - 2**31`)을 포팅하세요.
- **정수 나눗셈**은 0 쪽으로 버립니다(`-7 / 2 == -3`). Ruby는 내림입니다(`-4`).
  `(a.fdiv(b)).truncate`나 `a.quo(b).truncate`를 쓰세요. `%`는 피제수의 부호를 따르므로
  `remainder`를 쓰세요.
- **반올림**: `Math.round(-2.5) == -2`(0.5는 +무한대 쪽으로 올림), `RoundingMode.HALF_EVEN`을 쓰는
  `BigDecimal` -> `round(half: :even)`, `HALF_UP` -> `round(half: :up)`.
- **BigDecimal 금액** -> Ruby `BigDecimal`(require "bigdecimal"). 금액에는 절대 Float를 쓰지 마세요.
- **문자열**: `length()`는 JS처럼 UTF-16 유닛을 셉니다. `String.format("%.2f")` -> `format("%.2f")`.
  `equals`와 `==`: Ruby의 `==`는 값을 비교합니다.
- **정규식**: Java의 `\w`는 `UNICODE_CHARACTER_CLASS`가 없으면 ASCII만 매칭합니다. Ruby와 같습니다.
  `matches()`는 문자열 전체에 앵커를 걸고(`\A...\z`), `find()`는 그렇지 않습니다.
- **HashMap**의 순회 순서는 정해져 있지 않습니다. `LinkedHashMap`은 Ruby 해시처럼 삽입 순서를
  유지하고, `TreeMap`은 정렬되어 있습니다(`sort.to_h`). 원본이 `HashMap`을 쓰고 기록된 케이스에 순서가
  나타난다면 출력 전에 정렬하세요.

---
title: "C#과 ASP.NET Core에서 Ruby로"
description: "C#과 ASP.NET Core 구문이 Ruby와 Rails에 어떻게 대응하는지, 그리고 기록된 케이스를 어긋나게 만드는 함정."
---

# C#과 ASP.NET Core에서 Ruby로

Recorder: polyglot C# 어댑터(`dotnet` + 생성된 드라이버). static 메서드를 기록할 수 있습니다. ASP.NET
Core minimal API(`app.MapGet`)와 attribute 라우팅을 쓰는 컨트롤러는 `analyze`가 찾아냅니다.

## ASP.NET에서 Rails로

| ASP.NET Core | Rails |
|---|---|
| `app.MapGet("/x/{id}", ...)` / `[HttpGet("{id}")]` | 라우트 + 컨트롤러 액션 |
| `Results.Ok(x)` / `return Ok(x)` | `render json: x` |
| `Results.NotFound()` / `NotFound()` | `head :not_found`(기록된 본문과 맞출 것) |
| `CreatedAtAction(...)` | `render json: x, status: :created, location: ...` |
| Razor 페이지 / 뷰(`.cshtml`) | ERB 뷰(frontend.md) |
| Entity Framework `DbContext`, LINQ | ActiveRecord. `Where/Select/OrderBy/Include` -> `where/select/order/includes` |
| 데이터 어노테이션(`[Required]`, `[StringLength]`) | `validates` |
| Identity | Rails 인증 제너레이터(비밀번호 해시 형식이 다르므로 재해싱 계획 필요) |
| `IOptions<T>` / `appsettings.json` | `config/*.yml` + credentials |
| `BackgroundService` / Hangfire | Active Job + Solid Queue |
| System.Text.Json의 camelCase 출력 | camelCase 키 유지 |

## 구문

- **에러**: `ArgumentException`/`ArgumentNullException`/`ArgumentOutOfRangeException` ->
  `ArgumentError`, `InvalidOperationException` -> `RuntimeError`, `KeyNotFoundException` ->
  `KeyError`, `FormatException`(`int.Parse`) -> `ArgumentError`.
- **Nullable** `int?` -> `nil`, `??` -> `.nil? ? d : x`, `?.` -> `&.`.
- 컬렉션에 대한 **LINQ** -> Enumerable(`Aggregate` -> `reduce`, `GroupBy` -> `group_by`,
  `ToDictionary` -> `to_h`/`index_by`, 비어 있으면 예외를 던지는 `First()` -> `fetch(0)` / raise).
- **Record / 프로퍼티** -> `Data.define` / `attr_reader`.
- **`decimal`** -> `BigDecimal`. 절대 Float를 쓰지 마세요.

## 함정

- **반올림**: `Math.Round(2.5) == 2`(기본값이 은행원 반올림입니다!) -> `round(half: :even)`,
  `MidpointRounding.AwayFromZero` -> `round`. `ToString("F2")`와 문자열 보간 포맷은 현재 컬처를
  따르므로 소수점 구분자가 `,`일 수 있습니다.
- 정수 오버플로는 `checked`가 아니면 순환합니다. `/`는 0 쪽으로 버리고, `%`는 피제수의 부호를
  따릅니다.
- `string.Length`는 UTF-16 유닛을 셉니다. `string.Split(' ')`는 빈 항목을 유지합니다(Ruby에서는
  정규식과 함께 `split(" ", -1)`).
- `Dictionary<K,V>`의 열거 순서는 실제로는 삽입 순서지만 보장되지는 않습니다. 기록된 케이스에 순서가
  나타나면 정렬하세요.
- kind가 지정되지 않은 `DateTime`은 로컬 시간입니다. 기록에 나타난 방식대로 직렬화하세요.

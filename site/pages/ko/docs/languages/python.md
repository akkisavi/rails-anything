---
title: "Python에서 Ruby로"
description: "Python 구문이 Ruby와 Rails에 어떻게 대응하는지, 그리고 기록된 케이스를 어긋나게 만드는 함정."
---

# Python에서 Ruby로

Recorder: Python 어댑터(함수를 import해서 호출하며, 최상위 코드가 실행됩니다). 프레임워크: Flask,
FastAPI, Django 라우트는 `analyze`가 찾아냅니다.

## 구문

- **에러**: `raise ValueError(...)` -> `raise ArgumentError, "..."`, `KeyError` -> `KeyError`,
  `IndexError` -> `IndexError`, `TypeError` -> `TypeError`, 앱 자체의 예외 클래스 -> 같은 이름의
  `class Name < StandardError`.
- **None** -> `nil`. `Optional[T]` 파라미터의 기본값은 `nil`입니다. `x or default`는 `x`가 절대
  `0`, `""`, `[]`, `{}`가 아닐 때만 똑같이 동작합니다. Python은 이 값들을 false로 보지만 Ruby는
  그렇지 않습니다. `x.presence || default`나 명시적인 검사를 쓰세요.
- **Truthiness**: `if items:` -> `if items.any?`(또는 `unless items.empty?`), `if s:` ->
  `unless s.empty?`, `if n:` -> `unless n.zero?`.
- **컴프리헨션** -> `map` / `select` / `filter_map` / `each_with_object`, `dict(zip(a, b))` ->
  `a.zip(b).to_h`, `enumerate` -> `each_with_index`, `sorted(x, key=f)` -> `sort_by`(둘 다 안정
  정렬), `sum` -> `sum`.
- **문자열**: `len`, 슬라이싱, 인덱스는 Ruby의 `String#length`/`[]`처럼 코드 포인트를 셉니다.
  `s[a:b]` -> `s[a...b]`, `s[-1]`은 똑같이 동작하고, f-string -> 문자열 보간입니다. 인자 없는
  `str.split()` -> `split`(둘 다 연속된 공백을 하나로 처리)이지만 `split(" ")`은 다릅니다. Python은 빈
  문자열을 유지하고, Ruby의 `split(" ")`은 awk 방식입니다. `split(/ /, -1)`을 쓰세요.
- **딕셔너리**는 Ruby 해시처럼 삽입 순서를 유지합니다. JSON으로 나갈 때 문자열 키는 심볼이 아닌
  문자열(`"name"`)로 유지하세요.
- **클래스**: dataclass -> `Struct` / `Data.define` 또는 일반 클래스, `@property` -> reader 메서드,
  `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: 뷰 -> 컨트롤러 액션, `request.args` -> `params`, `jsonify(x)` ->
  `render json: x`, `abort(404)` -> `head :not_found`(또는 원본의 에러 본문), Django ORM ->
  ActiveRecord(`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`,
  `select_related` -> `includes`).

## 함정

- **반올림**: `round(2.5) == 2`(0.5는 짝수 쪽으로). Ruby는 `2.5.round == 3`입니다.
  `round(half: :even)`을 쓰세요. `round(x, 2)`도 이진값 기준으로 짝수 쪽 반올림을 합니다:
  `round(2.675, 2) == 2.67`.
- **나눗셈**: `/`는 항상 float를 반환합니다(`7 / 2 == 3.5`, `4 / 2 == 2.0`). Ruby는 `7 / 2 == 3`입니다.
  `fdiv`나 `/ 2.0`을 쓰세요. `//`는 내림입니다: `-7 // 2 == -4`로 Ruby의 `-7 / 2`와 같습니다.
- **나머지 연산**은 두 언어 모두 제수의 부호를 따릅니다(`-7 % 2 == 1`). 동일합니다.
- **int와 float**: `diff`는 `2`와 `2.0`을 구분합니다. `x / 2`를 반환하는 함수는 `x`가 짝수여도
  float를 반환합니다.
- **큰 정수**는 두 언어 모두 오버플로가 나지 않습니다. 동일합니다.
- **`str.isalpha`/`isdigit`**는 유니코드를 인식합니다. Ruby의 `/[[:alpha:]]/`도 그렇지만 `/[a-z]/`는
  아닙니다.
- **정규식**: Python의 `\w`, `\d`는 유니코드 문자와 숫자를 매칭하지만 Ruby는 ASCII만 매칭합니다.
  원본이 ASCII가 아닌 텍스트를 다룬다면 `\p{Word}` / `\p{Nd}`나 `[[:alnum:]_]`를 쓰세요. `re.match`는
  시작 위치에만 앵커를 겁니다(Ruby의 `\A`). `re.fullmatch` -> `\A...\z`.
- **서로 다른 타입을 섞어 정렬**하면 Python은 `TypeError`, Ruby는 `ArgumentError`를 발생시킵니다.
- **변경 가능한 기본 인자**(`def f(x=[])`)는 호출 사이에 상태를 공유합니다. 기록된 케이스에 나타날
  때만 이 버그를 포팅하세요.
- **시계와 난수**: 고정하거나(시간을 인자로 전달), 와일드카드에 대해 사용자에게 물어보세요.

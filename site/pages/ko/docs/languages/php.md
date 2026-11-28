---
title: "PHP와 Laravel에서 Ruby로"
description: "PHP와 Laravel 구문이 Ruby와 Rails에 어떻게 대응하는지, 그리고 기록된 케이스를 어긋나게 만드는 함정."
---

# PHP와 Laravel에서 Ruby로

Recorder: polyglot PHP 어댑터(생성된 드라이버를 통해 함수와 static 메서드를 호출합니다). Laravel
라우트(`Route::get`)는 `analyze`가 찾아냅니다.

## Laravel에서 Rails로(둘은 가까운 사촌입니다)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb`(`/api` 접두사 유지) |
| 컨트롤러 + `Request $request` | 컨트롤러 액션 + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + 기록된 본문을 돌려주는 `rescue_from` |
| Blade(`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB 레이아웃(`yield`/`content_for`), `each`, `<%= %>`(frontend.md) |
| Eloquent 모델, 관계, 스코프, cast | ActiveRecord 모델, association, 스코프, `attribute`/serializer |
| 마이그레이션 | Rails 마이그레이션. 단, 우선은 기존 테이블을 유지(ADR) |
| Form Request / `$request->validate([...])` | 모델 검증 또는 form object |
| 미들웨어 | `before_action` / Rack 미들웨어 |
| Queue / Job | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze 인증 | Rails 인증 제너레이터. bcrypt 해시는 그대로 이전 가능(`$2y$` -> `$2a$`) |

## 구문

- **에러**: `InvalidArgumentException` -> `ArgumentError`, `DivisionByZeroError` ->
  `ZeroDivisionError`, `RuntimeException` -> `RuntimeError`. 앱 자체의 예외는 이름을 그대로
  유지합니다.
- **배열은 순서 있는 맵입니다**: 키가 `0..n-1`인 PHP 배열은 JSON 리스트가 되지만, 중간에 빈 키가
  있으면(`unset`이나 `array_filter` 이후) JSON 객체가 됩니다. 기록에 리스트로 나타난다면
  `array_values`와 같은 의미(`values`)를 적용하세요.
- **null** -> `nil`. `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`. `empty($x)`는 `0`, `"0"`,
  `""`, `[]`, `null`에 대해 true입니다.
- **문자열**: `strlen`은 바이트 수(`bytesize`), `mb_strlen`은 문자 수(`length`)를 셉니다.
  `.` 연결 -> 문자열 보간.

## 함정

- **느슨한 비교**(`==`, strict 없는 `in_array`): `"1" == 1`, `"abc" == 0`(PHP 7). 기록된 케이스가
  이에 의존한다면 타입 변환을 명시적으로 포팅하세요.
- **반올림**: `round(2.5) == 3`, `round(-2.5) == -3`(0.5는 0에서 먼 쪽으로)으로 Ruby의 `round`와
  같습니다. `intdiv`는 0 쪽으로 버리고, `%`는 피제수의 부호를 따르며(`remainder`), `/`는 나누어
  떨어지면 int(`4 / 2 === 2`), 그렇지 않으면 float를 반환합니다.
- **정수 오버플로**가 나면 조용히 float로 바뀝니다.
- `json_encode`는 기본적으로 `/`를 `\/`로, 유니코드를 `\uXXXX`로 이스케이프합니다. 본문 텍스트는
  달라지지만 파싱한 JSON은 같습니다(replay는 파싱한 JSON을 비교합니다).
- `sort`, `usort`는 PHP 8 이전에는 안정 정렬이 아닙니다.

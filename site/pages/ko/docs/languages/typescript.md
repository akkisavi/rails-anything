---
title: "TypeScript와 JavaScript에서 Ruby로"
description: "TypeScript와 JavaScript 구문이 Ruby와 Rails에 어떻게 대응하는지, 그리고 기록된 케이스를 어긋나게 만드는 함정."
---

# TypeScript와 JavaScript에서 Ruby로

Recorder: Node 어댑터(모듈을 import하며, TypeScript는 먼저 트랜스파일합니다). 프레임워크: Express,
Fastify, Koa, NestJS 라우트는 `analyze`가 찾아냅니다. React/Vue/Angular/Svelte/Next.js 페이지는 ERB
뷰가 됩니다(frontend.md 참고).

## 구문

- **에러**: `throw new Error(m)` -> `raise m`(RuntimeError), `TypeError` -> `TypeError`,
  `RangeError` -> `RangeError`(또는 ArgumentError), 커스텀 `class X extends Error` ->
  `class X < StandardError`. reject된 promise는 raise에 해당합니다.
- **null / undefined** -> `nil`. 값이 `undefined`인 객체 키는 `JSON.stringify`에서 사라지지만,
  Rails의 `render json:`에서 `nil` 값은 `null`로 남습니다. 원본이 undefined 키가 사라지는 동작에
  기대고 있었다면 `compact`를 쓰세요.
- **숫자**: `number` 타입 하나뿐입니다. 정수 결과는 기록에서 int로, 소수 결과는 float로 나옵니다.
  `Number.isInteger(5.0)`은 true입니다. 기록에 int가 보이면 `Integer`를 반환하세요.
- **Truthiness**: JS에서는 `0`, `""`, `NaN`, `null`, `undefined`가 false지만, Ruby에서는
  `nil`/`false`만 false입니다. 문자열이라면 `x || default` -> `x.presence || default`, 숫자라면 0을
  명시적으로 검사하세요. `??` -> `x.nil? ? default : x`.
- **배열**: `map/filter/reduce/find/some/every/includes` -> `map/select/reduce/find/any?/all?/include?`.
  비교 함수 없는 `arr.sort()`는 **문자열로** 정렬합니다(`[10, 9, 1].sort() == [1, 10, 9]`). 이 경우
  `sort_by(&:to_s)`로 포팅하세요. `sort((a, b) => a - b)` -> `sort`.
- **객체**는 삽입 순서를 유지합니다. 단, 정수처럼 보이는 키는 JS가 오름차순으로 맨 앞에 둡니다.
  스프레드 `{...a, ...b}` -> `a.merge(b)`. 옵셔널 체이닝 `a?.b` -> `a&.dig(:b)` / `&.`.
- **문자열**: `length`와 인덱스는 UTF-16 코드 유닛을 셉니다. 이모지 하나는 2입니다. Ruby는 코드
  포인트를 셉니다. 이모지나 astral 문자가 길이, slice, 인덱스 계산에 들어가면 기록된 케이스에서
  드러납니다. 길이를 맞추려면 `s.encode("UTF-16LE").bytesize / 2`를 쓰세요. `substring`은 인자 순서가
  뒤바뀌면 서로 바꿔 처리하고, `slice`는 음수를 받습니다. `toUpperCase`는 `upcase`처럼 로캘과
  무관합니다.
- **Express**: `req.params` / `req.query` / `req.body` -> `params`, `res.status(201).json(x)` ->
  `render json: x, status: :created`, `res.redirect(path)` -> `redirect_to path`(둘 다 302),
  미들웨어 -> `before_action` / Rack 미들웨어, `express.static` -> `public/`.
- **비동기**: `await` 체인은 평범한 순차 호출이 됩니다. I/O에 대한 `Promise.all`은 순차 실행으로
  바꾸고, 지연 시간이 중요하다고 ADR에 적혀 있을 때만 스레드를 씁니다.
- **Mongoose / Prisma / Sequelize / TypeORM** -> ActiveRecord 모델. Mongo 문서는 스키마에 대한 결정
  (ADR)이나 mongoid gem이 필요합니다.

## 함정

- **반올림**: `Math.round(-2.5) == -2`(0.5는 +무한대 쪽으로), Ruby는 `-2.5.round == -3`입니다.
  `(x + 0.5).floor`를 쓰세요. `toFixed(2)`는 이진값을 반올림합니다: `(1.005).toFixed(2) == "1.00"`.
  Ruby의 `format("%.2f", 1.005) == "1.00"`도 같지만 `1.005.round(2) == 1.01`이므로 `format`을 쓰세요.
- **정수 나눗셈**: `7 / 2 == 3.5`입니다. `Math.floor(7 / 2)`는 내림, `Math.trunc`는 버림입니다(음수에서
  결과가 다릅니다). `%`는 피제수의 부호를 따릅니다(`-7 % 2 == -1`). Ruby는 제수의 부호를 따르므로(`1`)
  `remainder`를 쓰세요.
- **정규식**: `u` 플래그가 없으면 `\w`는 ASCII만 매칭합니다(Ruby와 같음). `/g`를 `.test()`와 함께
  쓰면 호출 사이에 `lastIndex` 상태가 유지됩니다. 기록에 나타날 때만 이 버그를 포팅하세요.
- **날짜**: `new Date(y, m, d)`의 월은 0부터 시작합니다. 날짜만 있는 문자열을 `Date.parse`하면
  UTC입니다.
- **parseInt("12px") == 12**지만 Ruby의 `Integer("12px")`는 예외를 발생시킵니다. `"12px".to_i`를
  쓰세요(단, `parseInt`가 `NaN`을 반환하는 곳에서 `to_i`는 0을 반환합니다).
- **`==` 타입 강제 변환**(`"1" == 1`): 기록된 케이스가 이에 의존한다면 변환을 명시적으로 포팅하세요.

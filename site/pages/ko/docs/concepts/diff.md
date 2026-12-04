---
title: "Diff, known diffs, drift"
description: "기록된 케이스를 Ruby 포팅 코드에 대해 재생합니다."
---

# Diff, known diffs, drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff`는 기록된 모든 케이스를 Ruby 포팅 코드에 대해 재생합니다. 결과는 반드시 **N/N**이어야 합니다.
불일치 항목을 묶어 보여 주고, 각각 처음 달라지는 지점을 알려 줍니다. 불일치는 동작 차이입니다.
고칠 대상은 포팅 코드이지, 기록이 아닙니다.

## 값을 비교하는 방식

- 에러 계열은 언어를 넘어 대응됩니다. `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`, `KeyError` / `NoSuchElementException` -> `KeyError`,
  `IndexError` / `IndexOutOfBounds` -> `IndexError`, `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`, 일반 `Error` / `RuntimeException` -> `RuntimeError`.
- 메시지는 `diff --messages`를 쓸 때만 비교합니다.
- 숫자는 타입을 유지합니다. `diff`는 `1`과 `1.0`을 구분합니다.

## 정체(stalled)

포팅 코드를 연속으로 세 번 수정해도 일치하는 케이스가 늘지 않으면, `diff`는 포팅이
**stalled** 상태라고 알립니다. 수정을 멈추고 남은 불일치를 사용자에게 보여 준 뒤 물어보세요.
빠진 규칙을 사용자가 알고 있을 수도 있습니다.

## Known diffs

포팅은 버그까지 포함해 동작을 그대로 유지합니다. 알려진 버그는 있는 그대로 옮기세요. 버그 수정은
`gate`를 통과한 뒤 별도의 변경으로 하고, 그로 인해 바뀌는 각 케이스를
`rails/port/known-diffs.jsonl`(`{"unit", "args", "actual", "reason"}`)에 적고 사용자의 동의를 받아야
합니다.

## Drift

```sh
rails-anything drift <repo>
```

원본이 계속 바뀌고 있나요? `drift`는 기록된 모든 유닛 케이스와 HTTP/CLI 케이스로 원본을 다시
실행하고, 이제 다르게 응답하는 항목과 어떤 케이스도 기록하지 않은 라우트를 나열합니다. drift가
생긴 유닛마다 `record`를 다시 실행한 다음 `diff`를 실행하세요. 새로 생긴 불일치가 곧 업스트림에서
바뀐 부분입니다.

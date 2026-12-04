---
title: "Record"
description: "원본 함수가 반환하고, 발생시키고, 출력하는 것을 기록합니다."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record`는 생성된 입력과 주어진 입력으로 원본을 실행하고, 각 호출이 반환하는 값, 발생시키는 예외,
출력하는 내용을 `rails/port/cases/*.jsonl`에 저장합니다. 이 케이스들이 포팅 코드가 맞춰야 할
명세입니다.

## 테스트가 케이스가 됩니다

`--from-tests -- <test command>`는 함수를 계측(instrument)한 상태로 원본의 테스트 스위트를
실행합니다(Python, TypeScript, JavaScript). 테스트가 만드는 서로 다른 호출 하나하나가 생성된 케이스와
함께 케이스로 저장됩니다(이것만 쓰려면 `--no-generate`). 소스 파일은 실행 후 바이트 단위까지 그대로
복원되며, 크래시가 나도 마찬가지입니다.

## 시계

함수가 시계를 읽는다면(`datetime.now`, `Date.now`, `time.time`, `date.today`) `--pin-clock`으로
기록하세요. 그러면 원본은 2026-01-01T00:00:00Z를 보게 되고, `diff`는 `Time.now`, `Date.today`,
`DateTime.now`를 같은 시각으로 고정한 채 포팅 코드를 실행합니다.

난수는 언어가 다르면 일치시킬 수 없습니다. 대신 무작위 값을 인자로 받거나 생성기를 주입하도록
바꾸세요.

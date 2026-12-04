---
title: "Gate"
description: "gate를 통과해야 완료입니다."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## 유닛 gate가 검사하는 항목

- 유닛이 기록되어 있고 기록이 수정되지 않았는지(`cases.jsonl`을 수정하면 실패)
- 기록이 최신인지(원본이 바뀌었다면 다시 기록)
- Ruby 문법이 올바르고 메서드가 정의되어 있는지
- `NotImplementedError` / `TODO` 스텁이나 디버거 호출이 없는지
- 결과를 실제로 계산하는지(기록된 응답을 코드에 적어 넣으면 실패)
- 포팅 코드가 원본 줄 수의 3배 + 50줄 이하인지
- 원본의 모든 `raise` / `throw`에 기록된 케이스가 도달하는지(gate가 지목하면
  `record --inputs`로 케이스를 추가)
- 테스트와 assertion 수가 마지막으로 통과한 gate 때보다 줄지 않았는지
- rubocop 경고가 없는지
- 기록된 모든 케이스가 일치하는지

실패한 검사마다 `fix`가 함께 나옵니다. 그것부터 실행하세요.

## CI에서

번들된 GitHub Action이 모든 pull request에서 `gate`를 실행합니다. [CI](/ko/docs/reference/ci)를
참고하세요.

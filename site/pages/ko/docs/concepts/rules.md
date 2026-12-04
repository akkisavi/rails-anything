---
title: "Rules"
description: "사용자가 바로잡은 동작을 이후 모든 조각이 지키게 합니다."
---

# Rules

```sh
rails-anything rules <repo>                    # list the rules
rails-anything rules <repo> --add "<rule>"     # add one
```

포팅된 동작을 사용자가 바로잡으면, 에이전트가 즉시 그것을 규칙으로 추가합니다. 이후의 모든 조각은
코드를 작성하기 전에 규칙을 읽기 때문에 같은 실수를 두 번 하지 않습니다. 규칙은
`rails/port/RULES.md`에 저장됩니다.

---
title: "Lift와 전환"
description: "더 이상 원본으로 넘어가는 요청이 없으면 프록시를 제거하고 전환합니다."
---

# Lift와 전환

fallback rate가 0이고 모든 유닛이 `gate`를 통과하면 다음을 실행합니다.

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

남는 것은 순수한 Rails 앱입니다.

## Lift 이후

이제 Rails 앱이 원본의 구조를 그대로 따를 필요가 없습니다. 이어서 구조를 다듬는 작업(RESTful
리소스, concern, form object, 원본이 폴링하던 곳의 Turbo Streams)을 진행할 수 있습니다. 한 번에
하나씩 바꾸고, 바꿀 때마다 replay가 통과해야 합니다.

## 전환

전환 시점은 사용자가 결정합니다. 원본 개발이 계속되는 동안에는 CI에서 `app replay`,
`bin/rails test`, `drift`를 계속 돌리세요. 사용자만 할 수 있는 단계(DNS, 시크릿, 프로덕션 배포,
원본 종료)에 대해서는 에이전트가 `rails/port/cutover.sh`를 작성합니다. 한 번에 한 단계씩 안내하고
단계마다 되돌릴 방법을 제시하는 대화형 스크립트입니다.

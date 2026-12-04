---
title: "Analyze"
description: "마이그레이션을 계획합니다. 라우트, 템플릿, 웨이브별 함수, 의존성, 결정 사항을 정리합니다."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze`는 보고만 합니다. 일반 명령이라 보고서를 만드는 데 토큰이 들지 않습니다. 다음을
나열합니다.

- 리포지토리에서 감지한 언어와 프레임워크
- [웨이브](/ko/docs/concepts/the-loop#%EC%9B%A8%EC%9D%B4%EB%B8%8C)별로 묶은 라우트, 템플릿, 함수와 `start_here` 유닛
- 모든 의존성과 그에 대응하는 Rails 대안. 대안이 없으면 `rails: null`
- 유닛별 위험 요소와 그 위치(`file:line`)
- 사용자와 함께 정해야 할 결정 사항과 각각의 권장안

Rails 대안이 없는 의존성을 몰래 직접 구현하는 일은 없습니다. 1차 자료를 바탕으로 조사하고 표시해
둡니다.

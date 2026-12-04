---
title: "Bridge"
description: "원본 함수 하나에 대한 Ruby 뼈대 코드를 생성합니다."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

유닛은 원본의 함수입니다. 가격 규칙, 파서, 검증기, 포매터 같은 것들이죠. `bridge`는
`rails/app/services/<module>.rb`에 Ruby 뼈대 코드(모듈 메서드, 또는 상태 없는 서비스 객체라면
클래스)를 작성하고, 다음 작업을 `rails/port/TASK.md`에 적습니다.

`bridge`는 이미 존재하는 메서드를 절대 덮어쓰지 않습니다.

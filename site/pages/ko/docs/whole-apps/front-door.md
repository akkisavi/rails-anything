---
title: "프런트 도어와 wire"
description: "원본 앞에 Rails를 두고 라우트를 하나씩 옮깁니다."
---

# 프런트 도어와 wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door`는 `rails/`에 Rails 앱을 만들고 daisyUI를 추가한 뒤, Rails가 맡지 않은 요청을 모두
원본(`RAILS_ANYTHING_ORIGINAL_URL`)으로 프록시하는 작은 Rack 미들웨어를 설치합니다.

**fallback rate**는 기록된 케이스 중 아직 원본이 응답하는 비율입니다. 이 값은 줄어들기만 합니다.

## 라우트 wire하기

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

메서드와 경로 하나당 한 번씩 실행합니다(접두사 단위라면 `ANY /admin/*`). wire한 라우트마다 kill
switch가 있습니다. `RAILS_ANYTHING_UNIT_<NAME>=original`로 설정하면 그 라우트를 다시 원본으로
돌려보냅니다.

라우트마다 다음 순서로 진행합니다. 라우트가 호출하는 유닛, 같은 테이블을 쓰는 모델, 경로와
파라미터, 상태 코드, 리다이렉트, JSON 구조가 같은 컨트롤러 액션, 그리고 뷰를 포팅합니다. 그런 다음 wire하면
`app replay`가 다시 100%가 되고 fallback rate는 더 낮아져야 합니다.

## CLI 도구

CLI의 프런트 도어는 `rails/bin/<name>`입니다. `app wire <repo> <unit> --command
<name>`으로 wire한 명령은 Rails에서 실행되고, 그 밖의 호출은 모두 원본을 exec합니다.

## 상태

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

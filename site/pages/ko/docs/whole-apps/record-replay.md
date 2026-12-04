---
title: "기록과 재생"
description: "모든 HTTP 요청의 응답을 부수 효과까지 포함해 기록하고, Rails를 거쳐 재생합니다."
---

# 기록과 재생

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

시작 명령은 `PORT`를 읽거나 `{port}`를 사용합니다(포트가 고정되어 있다면 `--port`). 파라미터가 없는
GET 라우트는 코드에서 자동으로 찾아내고, 나머지는 모두 `inputs.jsonl`에서 가져옵니다(한 줄에
`{"name", "method", "path", "headers", "body"}` 하나).

각 케이스에는 상태 코드, 리다이렉트, JSON, 페이지 텍스트가 저장됩니다. **모든 GET은 두 번
실행됩니다.** 실행할 때마다 바뀌는 값은 `[..]` 와일드카드가 됩니다.

## 부수 효과

카드 결제나 영수증 발송을 빠뜨린 포팅은 반드시 실패해야 합니다.

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND`는 앱의 설정값이 모든 호출을 기록하는 로컬 대역(stand-in)을 가리키도록
합니다. 종류는 `http`, `smtp`, `smtp_host`, `smtp_port`입니다. `--db-dump`는 GET이 아닌 요청이
끝날 때마다 실행되며, 그 결과 행(row)도 케이스에 포함됩니다. 재생할 때는 Rails 앱에도 같은 변수를
설정하므로, Rails 앱도 이 변수를 읽어야 합니다.

## CLI 앱

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

`cli.jsonl`에 호출 목록을 적습니다(`{"name", "args": [...], "stdin", "env"}`). 각 호출은 리포지토리의
임시 복사본에서 두 번 실행되며, 종료 코드, stdout, stderr, 그리고 호출이 쓴 파일이 케이스가 됩니다.

## 재생

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

페이지는 보이는 텍스트로 비교합니다. 그래서 마크업은 새로 만들어도 되지만 모든 제목, 레이블, 가격,
빈 상태 문구는 그대로 있어야 합니다. JSON은 정확히 일치해야 합니다.

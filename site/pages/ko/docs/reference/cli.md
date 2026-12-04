---
title: "CLI"
description: "rails-anything의 모든 명령."
---

# CLI

| 명령 | 하는 일 |
|---|---|
| `rails-anything go [-- <start command>]` | 마이그레이션을 다음 단계로 진행하고 `rails/port/TASK.md` 작성 |
| `rails-anything status [<repo>] [--json]` | 마이그레이션이 멈춘 위치: 단계, 다음 단계, 남은 유닛 (읽기 전용, 새 세션에서 가장 먼저 실행) |
| `rails-anything analyze <repo>` | 계획: 라우트, 템플릿, 웨이브별 함수, 의존성, 결정 사항 |
| `rails-anything bridge <repo> <unit>` | 함수 하나에 대한 Ruby 뼈대 코드를 `app/services`에 생성 |
| `rails-anything record <repo> <unit>` | 엣지 케이스, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock`으로 원본 함수 기록 |
| `rails-anything diff <repo> <unit>` | 케이스를 Ruby 포팅 코드에 대해 재생(N/N이어야 함) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | gate를 통과해야 완료 |
| `rails-anything rules <repo> [--add "<rule>"]` | 사용자가 바로잡은 동작을 이후 모든 조각이 유지 |
| `rails-anything drift <repo>` | 기록한 뒤로 원본이 바뀌었는지 확인 |
| `rails-anything app record <repo> --http -- <start command>` | HTTP로 원본 전체를 기록(부수 효과는 `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI 도구 기록 |
| `rails-anything app front-door <repo>` | 아직 포팅되지 않은 라우트를 프록시하는 Rails 앱 |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | 라우트를 Rails에 넘김(CLI라면 `--command <name>`) |
| `rails-anything app replay <repo>` | 모든 HTTP 케이스를 Rails를 거쳐 재생(`--original`, `--case`) |
| `rails-anything app status <repo>` | fallback rate, wire된 라우트, 완료된 유닛 |
| `rails-anything app lift <repo>` | 더 이상 원본으로 넘어가는 요청이 없으면 프록시 제거 |
| `rails-anything setup \| doctor \| mcp` | 에이전트용 설치, 런타임 확인, MCP 서버 |

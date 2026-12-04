---
title: "빠른 시작"
description: "Rails Anything을 설치하고, 코딩 에이전트에 등록한 뒤 마이그레이션을 시작합니다."
---

# 빠른 시작

## 에이전트에게 맡기기

다음 내용을 Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot 또는 Cline에 붙여 넣으세요.

```text
Install Rails Anything with npm i -g rails-anything, then run rails-anything setup. Run rails-anything go -- <command that starts this app> and finish the port until rails-anything gate --app passes.
```

에이전트가 Rails Anything 스킬을 불러오고, 포팅에 필요한 결정 사항을 묻고, 사용자가 정한
체크포인트에서 멈춥니다.

## 직접 하기

```sh
npm install -g rails-anything
rails-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
rails-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **경고.** 기록은 원본의 실제 코드를 실행합니다. 복사본에서 테스트 데이터베이스와 함께 작업하세요
> (`--db-reset "<command>"`). 절대로 프로덕션 데이터를 대상으로 실행하지 마세요.

## 단 하나의 명령: `go`

```sh
rails-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
rails-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
rails-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

실행할 때마다 마이그레이션이 다음 단계로 넘어가고 `rails/port/TASK.md`가 작성됩니다. 거기 적힌
대로 작업한 뒤(또는 에이전트에게 맡긴 뒤) `go`를 다시 실행하세요. [루프](/ko/docs/concepts/the-loop)를
참고하세요.

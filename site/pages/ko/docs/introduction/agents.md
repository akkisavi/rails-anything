---
title: "에이전트 설정"
description: "Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot, Cline에 Rails Anything 스킬과 MCP 서버를 추가합니다."
---

# 에이전트 설정

```sh
rails-anything setup
```

`setup`은 **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot, Cline**에 스킬과 MCP 서버를 추가합니다.
추가한 뒤에는 에이전트를 재시작해야 반영됩니다.

## 그 밖의 MCP 클라이언트

서버를 직접 실행합니다.

```sh
rails-anything mcp
```

모든 단계를 도구(tool)로 제공합니다. [MCP 도구](/ko/docs/reference/mcp-tools)를 참고하세요.

## Claude Code 플러그인으로 설치

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## 스킬이 하는 일

스킬은 결정 사항(데이터베이스, 인증, 동등성 기준, 전환)을 꼼꼼히 묻고 ADR로 기록합니다. 직접
정한 체크포인트에서 멈추고, 세 번 시도해도 일치하는 케이스가 하나도 늘지 않으면 멈춰서 질문합니다.
사용자가 바로잡은 내용은 이후 모든 조각이 지키는 규칙이 됩니다(`rails-anything rules --add`).

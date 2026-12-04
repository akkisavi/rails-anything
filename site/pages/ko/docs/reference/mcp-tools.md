---
title: "MCP 도구"
description: "마이그레이션의 각 단계를 MCP 도구로 제공합니다."
---

# MCP 도구

`rails-anything mcp`는 CLI와 같은 단계를 제공하는 MCP 서버를 실행합니다.

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`.

프롬프트도 두 가지 제공합니다. `port_whole_app`(앱 전체를 Rails + Hotwire + daisyUI로 마이그레이션)과
`port_unit`(함수 하나를 포팅하고 gate 통과)입니다.

에이전트에서 MCP 도구가 보이지 않으면 CLI로 똑같이 할 수 있습니다.

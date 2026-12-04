---
title: "أدوات MCP"
description: "خطوات عملية الترحيل على شكل أدوات MCP."
---

# أدوات MCP

يشغّل `rails-anything mcp` خادم MCP يحتوي على الخطوات نفسها الموجودة في CLI:

`status`، `go`، `analyze`، `bridge`، `record`، `diff`، `gate`، `rules`، `app_record`، `app_replay`،
`app_front_door`، `app_wire`، `app_status`، `app_lift`، `doctor`.

ويوفّر أيضًا موجّهين (prompts): `port_whole_app` (ترحيل التطبيق بأكمله إلى Rails + Hotwire + daisyUI)
و`port_unit` (نقل دالة واحدة واجتياز الـ gate الخاصة بها).

إذا كانت أدوات MCP غير متاحة في وكيلك، فإن CLI يؤدي المهمة نفسها.

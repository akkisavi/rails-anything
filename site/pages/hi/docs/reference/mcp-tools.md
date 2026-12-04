---
title: "MCP tools"
description: "Migration के steps, MCP tools के रूप में।"
---

# MCP tools

`rails-anything mcp` एक MCP server चलाता है जिसमें CLI जैसे ही steps हैं:

`status`, `go`, `analyze`, `bridge`, `record`, `diff`, `gate`, `rules`, `app_record`, `app_replay`,
`app_front_door`, `app_wire`, `app_status`, `app_lift`, `doctor`।

यह दो prompts भी देता है: `port_whole_app` (पूरे app को Rails + Hotwire + daisyUI पर migrate करें)
और `port_unit` (एक function port करें और उसका gate pass करें)।

अगर आपके agent में MCP tools नहीं दिख रहे, तो CLI यही काम करता है।

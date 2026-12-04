---
title: "अपना agent सेट करें"
description: "Rails Anything skill और MCP server को Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot और Cline में जोड़ें।"
---

# अपना agent सेट करें

```sh
rails-anything setup
```

`setup` skill और MCP server को **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot और
Cline** में जोड़ता है। इसके बाद agent को restart करें, ताकि वह इन्हें load कर ले।

## कोई और MCP client

Server खुद चलाएँ:

```sh
rails-anything mcp
```

यह हर step को एक tool के रूप में देता है; देखें [MCP tools](/hi/docs/reference/mcp-tools)।

## Claude Code plugin के रूप में

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Skill क्या करता है

Skill आपसे फ़ैसलों (database, auth, equivalence bar, cut-over) पर खूब सवाल पूछता है और उन्हें
ADRs के रूप में लिख देता है, आपके चुने हुए checkpoints पर रुकता है, और जब तीन कोशिशों में एक भी
नया case मेल नहीं खाता तो रुककर पूछता है। आप जो सुधार करते हैं, वे rules बन जाते हैं जिन्हें आगे का हर हिस्सा मानता है
(`rails-anything rules --add`)।

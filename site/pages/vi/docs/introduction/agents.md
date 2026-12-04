---
title: "Thiết lập agent của bạn"
description: "Thêm skill và MCP server của Rails Anything vào Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot và Cline."
---

# Thiết lập agent của bạn

```sh
rails-anything setup
```

`setup` thêm skill và MCP server vào **Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot và
Cline**. Sau đó hãy khởi động lại agent để nó nhận chúng.

## Các MCP client khác

Tự chạy server:

```sh
rails-anything mcp
```

Server cung cấp mọi bước dưới dạng tool; xem [Công cụ MCP](/vi/docs/reference/mcp-tools).

## Dưới dạng plugin của Claude Code

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## Skill làm gì

Skill hỏi kỹ bạn về các quyết định (database, auth, mức tương đương yêu cầu, cut-over) và ghi
chúng lại dưới dạng ADR, dừng ở các checkpoint bạn chọn, và dừng lại để hỏi khi ba lần thử liên tiếp
không làm tăng thêm case nào khớp. Những chỉnh sửa bạn đưa ra sẽ thành quy tắc mà mọi phần sau đều tuân theo
(`rails-anything rules --add`).

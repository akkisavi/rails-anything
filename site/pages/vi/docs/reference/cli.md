---
title: "CLI"
description: "Mọi lệnh của ruby-anything."
---

# CLI

| Lệnh | Chức năng |
|---|---|
| `ruby-anything go [-- <start command>]` | Đưa migration sang giai đoạn tiếp theo và ghi ra `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Quá trình chuyển đổi dừng ở đâu: giai đoạn, bước tiếp theo, các unit còn mở (chỉ đọc; chạy đầu tiên trong phiên mới) |
| `ruby-anything analyze <repo>` | Kế hoạch: route, template, function theo từng đợt, dependency, quyết định |
| `ruby-anything bridge <repo> <unit>` | Khung Ruby cho một function trong `app/services` |
| `ruby-anything record <repo> <unit>` | Ghi lại function gốc trên các edge case, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Phát lại các case trên bản port Ruby (phải đạt N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Xong nghĩa là gate pass |
| `ruby-anything rules <repo> [--add "<rule>"]` | Hành vi bạn đã chỉnh sửa, được mọi phần sau tuân theo |
| `ruby-anything drift <repo>` | Bản gốc có thay đổi kể từ khi được ghi lại không? |
| `ruby-anything app record <repo> --http -- <start command>` | Ghi lại toàn bộ bản gốc qua HTTP (`--effect-env`, `--db-dump` cho side effect) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Ghi lại một công cụ CLI |
| `ruby-anything app front-door <repo>` | Ứng dụng Rails proxy các route chưa được port |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Giao một route cho Rails (`--command <name>` cho CLI) |
| `ruby-anything app replay <repo>` | Phát lại mọi case HTTP qua Rails (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Tỷ lệ fallback, các route đã wire, các unit đã xong |
| `ruby-anything app lift <repo>` | Gỡ bỏ proxy khi không còn gì fallback |
| `ruby-anything setup \| doctor \| mcp` | Cài đặt cho agent, kiểm tra runtime, MCP server |

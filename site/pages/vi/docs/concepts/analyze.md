---
title: "Analyze"
description: "Lên kế hoạch migration: route, template, function theo từng đợt, dependency và các quyết định."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` chỉ báo cáo. Đây là một lệnh thông thường, nên bản báo cáo không tốn token nào. Nó liệt kê:

- ngôn ngữ và framework được nhận diện từ repository;
- route, template và function, được nhóm theo [đợt (wave)](/vi/docs/concepts/the-loop#c%C3%A1c-%C4%91%E1%BB%A3t-(wave)), kèm các
  unit `start_here`;
- mọi dependency kèm thứ tương đương trong Rails, và `rails: null` nếu không có;
- rủi ro của từng unit, tại `file:line` tương ứng;
- các quyết định cần thống nhất với bạn, mỗi quyết định kèm một đề xuất.

Một dependency không có thứ tương đương trong Rails sẽ không bao giờ bị tự viết lại một cách âm thầm: hãy tìm hiểu nó từ
các nguồn chính thống và đánh dấu nó.

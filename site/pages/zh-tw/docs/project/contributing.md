---
title: "參與貢獻"
description: "如何為 Rails Anything 做出貢獻。"
---

# 參與貢獻

歡迎在 [GitHub](https://github.com/akkisavi/rails-anything) 上提出 issue 與 pull request。

開 pull request 之前：

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **絕不造假結果。** 不要為不存在的功能寫死數字或做出 UI；尚未完成的項目請標示為「planned」。
- 變更 gate 的語意需要附上 spec，並在 `docs/decisions.md` 中加一行說明。
- 新增語言需要一個 recorder、一筆 registry 項目與 spec：詳見儲存庫中的 `docs/ADDING_A_LANGUAGE.md`。

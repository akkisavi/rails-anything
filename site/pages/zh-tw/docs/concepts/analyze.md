---
title: "Analyze"
description: "規劃遷移：路由、模板、依波次排列的函式、相依套件與決策。"
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` 只負責產生報告。它是一般的指令，所以產生報告不會消耗任何 token。它會列出：

- 從儲存庫偵測到的語言與框架；
- 依 [波次](/zh-tw/docs/concepts/the-loop#%E6%B3%A2%E6%AC%A1) 分組的路由、模板與函式，以及標示為 `start_here` 的單元；
- 每個相依套件與其對應的 Rails 方案，沒有對應方案時標示為 `rails: null`；
- 每個單元的風險，並標出所在的 `file:line`；
- 需要和你確認的決策，每項都附上建議。

沒有 Rails 對應方案的相依套件，絕不會被默默地自行手刻：要先查證第一手資料，再把它標記出來。

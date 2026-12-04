---
title: "CI"
description: "Chạy gate trên mọi pull request bằng GitHub Action đi kèm."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Thêm `rails-anything drift <repo>` trong khi bản gốc vẫn đang được phát triển, để các thay đổi ở upstream hiện ra
dưới dạng các case bị drift.

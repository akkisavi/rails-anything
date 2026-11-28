---
title: "CI"
description: "Chạy gate trên mọi pull request bằng GitHub Action đi kèm."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Thêm `ruby-anything drift <repo>` trong khi bản gốc vẫn đang được phát triển, để các thay đổi ở upstream hiện ra
dưới dạng các case bị drift.

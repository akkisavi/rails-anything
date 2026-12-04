---
title: "CI"
description: "使用內建的 GitHub Action，在每個 pull request 上執行 gate。"
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

在原版仍持續開發的期間，請加上 `rails-anything drift <repo>`，讓上游的變動以 drift 案例的形式出現。

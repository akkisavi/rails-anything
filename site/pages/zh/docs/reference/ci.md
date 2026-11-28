---
title: "CI"
description: "使用内置的 GitHub Action 在每个 pull request 上运行 gate。"
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

如果原应用仍在开发中，再加上 `ruby-anything drift <repo>`，这样上游的变化会以漂移用例的形式显示出来。

---
title: "CI"
description: "同梱の GitHub Action で、すべての pull request に対して gate を実行します。"
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

元のアプリの開発が続いている間は `rails-anything drift <repo>` を追加してください。上流の変更が
ドリフトしたケースとして現れます。

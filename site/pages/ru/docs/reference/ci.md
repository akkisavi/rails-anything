---
title: "CI"
description: "Запускайте gate на каждый pull request с помощью встроенного GitHub Action."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Пока оригинал продолжают разрабатывать, добавьте `rails-anything drift <repo>`, чтобы изменения в
оригинале проявлялись как кейсы с расхождениями.

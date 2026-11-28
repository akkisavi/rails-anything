---
title: "CI"
description: "Запускайте gate на каждый pull request с помощью встроенного GitHub Action."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Пока оригинал продолжают разрабатывать, добавьте `ruby-anything drift <repo>`, чтобы изменения в
оригинале проявлялись как кейсы с расхождениями.

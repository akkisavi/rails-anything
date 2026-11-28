---
title: "CI"
description: "Запускайте gate на кожному pull request за допомогою вбудованого GitHub Action."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Додайте `ruby-anything drift <repo>`, поки оригінал ще розробляється, щоб зміни в ньому
проявлялися як кейси з дрейфом.

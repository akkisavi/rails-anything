---
title: "CI"
description: "Запускайте gate на кожному pull request за допомогою вбудованого GitHub Action."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Додайте `rails-anything drift <repo>`, поки оригінал ще розробляється, щоб зміни в ньому
проявлялися як кейси з дрейфом.

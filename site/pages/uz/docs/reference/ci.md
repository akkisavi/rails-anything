---
title: "CI"
description: "Birga taqdim etilgan GitHub Action yordamida har bir pull requestda gate'ni ishga tushiring."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Asl loyiha hali ishlab chiqilayotgan bo'lsa, `rails-anything drift <repo>` qo'shing; shunda undagi o'zgarishlar tafovutli holatlar sifatida ko'rinadi.

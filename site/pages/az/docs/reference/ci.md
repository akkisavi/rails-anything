---
title: "CI"
description: "Daxil edilmiş GitHub Action ilə hər pull request-də gate-i işlədin."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Orijinalın inkişafı davam edərkən `rails-anything drift <repo>` əlavə edin ki, mənbədəki dəyişikliklər fərqlənmiş hallar kimi görünsün.

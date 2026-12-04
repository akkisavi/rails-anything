---
title: "CI"
description: "Бірге берілген GitHub Action арқылы әр pull request-те gate іске қосыңыз."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Түпнұсқа әлі әзірленіп жатқанда `rails-anything drift <repo>` қосыңыз: сонда бастапқы өзгерістер сәйкес келмейтін жағдайлар ретінде көрінеді.

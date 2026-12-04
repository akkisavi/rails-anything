---
title: "CI"
description: "Ejecuta el gate en cada pull request con la GitHub Action incluida."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Añade `rails-anything drift <repo>` mientras el original siga en desarrollo, para que los cambios en
upstream aparezcan como casos con drift.

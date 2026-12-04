---
title: "CI"
description: "Paketle gelen GitHub Action ile gate'i her pull request'te çalıştır."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Orijinal hâlâ geliştirilirken `rails-anything drift <repo>` ekle; böylece upstream değişiklikleri
drift olan vakalar olarak görünür.

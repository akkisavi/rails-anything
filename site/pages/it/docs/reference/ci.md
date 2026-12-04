---
title: "CI"
description: "Esegui il gate su ogni pull request con la GitHub Action inclusa."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Aggiungi `rails-anything drift <repo>` finché l'originale è ancora in sviluppo, così le modifiche
upstream emergono come casi in drift.

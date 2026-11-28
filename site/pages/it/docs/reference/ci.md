---
title: "CI"
description: "Esegui il gate su ogni pull request con la GitHub Action inclusa."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Aggiungi `ruby-anything drift <repo>` finché l'originale è ancora in sviluppo, così le modifiche
upstream emergono come casi in drift.

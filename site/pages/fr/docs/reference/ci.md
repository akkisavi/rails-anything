---
title: "CI"
description: "Exécutez le gate sur chaque pull request avec la GitHub Action fournie."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Ajoutez `rails-anything drift <repo>` tant que l'original est encore développé, pour que les
changements en amont apparaissent comme des cas qui ont dérivé.

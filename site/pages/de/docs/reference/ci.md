---
title: "CI"
description: "Führe das Gate bei jedem Pull Request mit der mitgelieferten GitHub Action aus."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Füge `rails-anything drift <repo>` hinzu, solange das Original noch weiterentwickelt wird, damit
Änderungen upstream als gedriftete Fälle auftauchen.

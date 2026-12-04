---
title: "CI"
description: "Execute o gate em cada pull request com a GitHub Action incluída."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Adicione `rails-anything drift <repo>` enquanto o original ainda estiver em desenvolvimento, para que as
mudanças no upstream apareçam como casos com drift.

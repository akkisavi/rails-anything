---
title: "CI"
description: "Бергә бирелгән GitHub Action белән һәр pull request-та gate эшләтегез."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Оригинал әле эшләнсә, `rails-anything drift <repo>` өстәгез: чыганактагы үзгәрешләр аерылган очраклар итеп күренәчәк.

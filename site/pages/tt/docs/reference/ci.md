---
title: "CI"
description: "Бергә бирелгән GitHub Action белән һәр pull request-та gate эшләтегез."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Оригинал әле эшләнсә, `ruby-anything drift <repo>` өстәгез: чыганактагы үзгәрешләр аерылган очраклар итеп күренәчәк.

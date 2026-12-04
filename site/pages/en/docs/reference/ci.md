---
title: "CI"
description: "Run the gate on every pull request with the bundled GitHub Action."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Add `rails-anything drift <repo>` while the original is still developed, so upstream changes show
up as drifted cases.

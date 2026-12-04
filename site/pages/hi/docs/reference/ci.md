---
title: "CI"
description: "साथ आने वाले GitHub Action से हर pull request पर gate चलाएँ।"
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

जब तक original पर काम चल रहा है, `rails-anything drift <repo>` जोड़ें, ताकि upstream के बदलाव
drifted cases के रूप में दिखें।

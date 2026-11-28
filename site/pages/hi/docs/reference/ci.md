---
title: "CI"
description: "साथ आने वाले GitHub Action से हर pull request पर gate चलाएँ।"
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

जब तक original पर काम चल रहा है, `ruby-anything drift <repo>` जोड़ें, ताकि upstream के बदलाव
drifted cases के रूप में दिखें।

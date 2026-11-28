---
title: "CI"
description: "Goşulan GitHub Action bilen her pull request'de gate barlagyny işlediň."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Asyl programma henizem ösdürilýän bolsa, `ruby-anything drift <repo>` goşuň; şonda asyl nusgadaky üýtgeşmeler tapawutlanan ýagdaýlar hökmünde görkeziler.

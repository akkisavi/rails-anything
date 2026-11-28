---
title: "CI"
description: "Jalankan gate pada setiap pull request dengan GitHub Action bawaan."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Tambahkan `ruby-anything drift <repo>` selama aplikasi asli masih dikembangkan, agar perubahan di
upstream muncul sebagai case yang mengalami drift.

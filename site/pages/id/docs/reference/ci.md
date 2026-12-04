---
title: "CI"
description: "Jalankan gate pada setiap pull request dengan GitHub Action bawaan."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Tambahkan `rails-anything drift <repo>` selama aplikasi asli masih dikembangkan, agar perubahan di
upstream muncul sebagai case yang mengalami drift.

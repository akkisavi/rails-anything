---
title: "CI"
description: "شغّل الـ gate على كل pull request باستخدام GitHub Action المرفق."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

أضف `rails-anything drift <repo>` ما دام الأصل قيد التطوير، لكي تظهر التغييرات في المصدر
على شكل حالات منحرفة.

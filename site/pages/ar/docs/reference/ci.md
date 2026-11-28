---
title: "CI"
description: "شغّل الـ gate على كل pull request باستخدام GitHub Action المرفق."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

أضف `ruby-anything drift <repo>` ما دام الأصل قيد التطوير، لكي تظهر التغييرات في المصدر
على شكل حالات منحرفة.

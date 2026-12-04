---
title: "CI"
description: "اجرای gate روی هر pull request با GitHub Action همراه پروژه."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

تا وقتی نسخهٔ اصلی هنوز توسعه داده می‌شود، `rails-anything drift <repo>` را اضافه کنید تا تغییرات upstream به‌صورت
caseهای دچار drift نمایان شوند.

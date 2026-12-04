---
title: "CI"
description: "Кошо берилген GitHub Action менен ар бир pull request үчүн gate иштетиңиз."
---

# CI

```yaml
- uses: akkisavi/rails-anything/packages/rails-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Түп нуска өнүктүрүлүп жатканда `rails-anything drift <repo>` кошуңуз, ошондо баштапкы долбоордогу өзгөрүүлөр айырмаланган учурлар катары көрүнөт.

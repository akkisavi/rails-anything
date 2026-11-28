---
title: "CI"
description: "Кошо берилген GitHub Action менен ар бир pull request үчүн gate иштетиңиз."
---

# CI

```yaml
- uses: akkisavi/ruby-anything/packages/ruby-anything@master
  with:
    app: "true"      # also bin/rails test, rubocop, brakeman and the full replay
```

Түп нуска өнүктүрүлүп жатканда `ruby-anything drift <repo>` кошуңуз, ошондо баштапкы долбоордогу өзгөрүүлөр айырмаланган учурлар катары көрүнөт.

---
title: "Участие в разработке"
description: "Как внести вклад в Rails Anything."
---

# Участие в разработке

Issues и pull request'ы приветствуются на [GitHub](https://github.com/akkisavi/rails-anything).

Перед тем как открыть pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Никогда не подделывайте результаты.** Никаких захардкоженных чисел или UI для несуществующих
  функций; помечайте незавершённое как «planned».
- Изменение семантики gate требует спецификации и строки в `docs/decisions.md`.
- Добавление языка требует рекордера, записи в реестре и спецификаций: см.
  `docs/ADDING_A_LANGUAGE.md` в репозитории.

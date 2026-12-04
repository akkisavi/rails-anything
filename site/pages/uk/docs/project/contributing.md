---
title: "Як долучитися"
description: "Як зробити внесок у Rails Anything."
---

# Як долучитися

Issues і pull requests вітаються на [GitHub](https://github.com/akkisavi/rails-anything).

Перш ніж відкривати pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Ніколи не підробляйте результати.** Жодних захардкоджених чисел чи UI для функцій, яких не
  існує; позначайте незавершене як "planned".
- Зміна семантики gate потребує spec і рядка в `docs/decisions.md`.
- Додавання мови потребує рекордера, запису в реєстрі та specs: див.
  `docs/ADDING_A_LANGUAGE.md` у репозиторії.

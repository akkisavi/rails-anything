---
title: "Contributing"
description: "How to contribute to Rails Anything."
---

# Contributing

Issues and pull requests are welcome on [GitHub](https://github.com/akkisavi/rails-anything).

Before opening a pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Never fake results.** No hardcoded numbers or UI for features that don't exist; label
  unfinished things "planned".
- Changing gate semantics needs a spec and a line in `docs/decisions.md`.
- Adding a language needs a recorder, a registry entry and specs: see
  `docs/ADDING_A_LANGUAGE.md` in the repository.

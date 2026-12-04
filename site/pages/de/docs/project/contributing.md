---
title: "Mitwirken"
description: "Wie du zu Rails Anything beitragen kannst."
---

# Mitwirken

Issues und Pull Requests sind auf [GitHub](https://github.com/akkisavi/rails-anything) willkommen.

Bevor du einen Pull Request aufmachst:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Fälsche nie Ergebnisse.** Keine hartcodierten Zahlen und keine UI für Features, die es nicht
  gibt; kennzeichne Unfertiges als „geplant“.
- Wer die Semantik des Gates ändert, braucht eine Spec und eine Zeile in `docs/decisions.md`.
- Für eine neue Sprache braucht es einen Recorder, einen Registry-Eintrag und Specs: siehe
  `docs/ADDING_A_LANGUAGE.md` im Repository.

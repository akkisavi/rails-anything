---
title: "Contribuire"
description: "Come contribuire a Rails Anything."
---

# Contribuire

Issue e pull request sono benvenute su [GitHub](https://github.com/akkisavi/rails-anything).

Prima di aprire una pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Non falsificare mai i risultati.** Niente numeri hardcoded né UI per funzionalità che non
  esistono; etichetta le cose non finite come "planned".
- Cambiare la semantica del gate richiede una spec e una riga in `docs/decisions.md`.
- Aggiungere un linguaggio richiede un recorder, una voce nel registry e delle spec: vedi
  `docs/ADDING_A_LANGUAGE.md` nel repository.

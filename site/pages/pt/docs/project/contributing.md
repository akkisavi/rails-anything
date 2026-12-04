---
title: "Como contribuir"
description: "Como contribuir com o Rails Anything."
---

# Como contribuir

Issues e pull requests são bem-vindos no [GitHub](https://github.com/akkisavi/rails-anything).

Antes de abrir um pull request:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Nunca falsifique resultados.** Nada de números fixos no código nem de UI para funcionalidades que
  não existem; marque o que não está terminado como "planned".
- Mudar a semântica do gate exige um spec e uma linha em `docs/decisions.md`.
- Adicionar uma linguagem exige um recorder, uma entrada no registry e specs: veja
  `docs/ADDING_A_LANGUAGE.md` no repositório.

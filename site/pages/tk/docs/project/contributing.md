---
title: "Goşant goşmak"
description: "Rails Anything taslamasyna nähili goşant goşmaly."
---

# Goşant goşmak

[GitHub](https://github.com/akkisavi/rails-anything) arkaly issue we pull request iberip bilersiňiz.

Pull request açmazdan öň:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Netijeleri hiç haçan galplaşdyrmaň.** Ýok funksiýalar üçin koda berk ýazylan sanlary ýa-da UI döretmäň; tamamlanmadyk zatlary "meýilleşdirilen" diýip belläň.
- Gate semantikasyny üýtgetmek üçin spec we `docs/decisions.md` içinde bellik gerek.
- Dil goşmak üçin recorder, registry ýazgysy we spec'ler gerek: repository-däki `docs/ADDING_A_LANGUAGE.md` faýlyna serediň.

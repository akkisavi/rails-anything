---
title: "Katkıda bulunma"
description: "Rails Anything'e nasıl katkıda bulunulur."
---

# Katkıda bulunma

Issue'lar ve pull request'ler [GitHub](https://github.com/akkisavi/rails-anything)'da memnuniyetle
karşılanır.

Bir pull request açmadan önce:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Sonuçları asla uydurma.** Var olmayan özellikler için hardcode edilmiş sayılar ya da UI yok;
  bitmemiş şeyleri "planlanan" olarak etiketle.
- Gate semantiğini değiştirmek bir spec ve `docs/decisions.md` içinde bir satır gerektirir.
- Bir dil eklemek bir recorder, bir registry kaydı ve spec'ler gerektirir: repodaki
  `docs/ADDING_A_LANGUAGE.md` dosyasına bak.

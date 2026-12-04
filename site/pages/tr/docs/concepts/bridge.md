---
title: "Bridge"
description: "Orijinalin tek bir fonksiyonu için Ruby iskeletini üret."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Birimler orijinalin fonksiyonlarıdır: fiyatlandırma kuralları, parser'lar, validator'lar,
formatter'lar. `bridge`, Ruby iskeletini `rails/app/services/<module>.rb` içine (module
metotları ya da stateless service object'ler için bir class olarak) ve sıradaki görevi
`rails/port/TASK.md` içine yazar.

`bridge` zaten var olan bir metodun üzerine asla yazmaz.

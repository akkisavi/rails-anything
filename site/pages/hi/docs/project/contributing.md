---
title: "Contribute करें"
description: "Rails Anything में contribute कैसे करें।"
---

# Contribute करें

[GitHub](https://github.com/akkisavi/rails-anything) पर issues और pull requests का स्वागत है।

Pull request खोलने से पहले:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Results कभी नकली न बनाएँ।** जो features मौजूद नहीं हैं, उनके लिए कोई hardcoded numbers या UI नहीं; अधूरी चीज़ों
  पर "planned" label लगाएँ।
- Gate semantics बदलने के लिए एक spec और `docs/decisions.md` में एक line चाहिए।
- नई भाषा जोड़ने के लिए एक recorder, एक registry entry और specs चाहिए: repository में
  `docs/ADDING_A_LANGUAGE.md` देखें।

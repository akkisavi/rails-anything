---
title: "Bridge"
description: "Orijinalın bir funksiyası üçün Ruby skeletini yaradın."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Unit-lər orijinalın funksiyalarıdır: qiymət qaydaları, parser-lər, validator-lar, formatlayıcılar.
`bridge` Ruby skeletini `rails/app/services/<module>.rb` faylına (modul metodları və ya state-siz
service obyektləri üçün klass) və növbəti tapşırığı `rails/port/TASK.md` faylına yazır.

`bridge` artıq mövcud olan metodu heç vaxt üzərinə yazmır.

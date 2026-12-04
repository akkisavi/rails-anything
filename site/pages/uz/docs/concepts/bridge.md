---
title: "Bridge"
description: "Asl loyihadagi bitta funksiya uchun Ruby skeletini yarating."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Unit'lar asl loyihadagi funksiyalardir: narx qoidalari, parserlar, validatorlar, formatlagichlar. `bridge` Ruby skeletini `rails/app/services/<module>.rb` fayliga (modul metodlari yoki holatsiz servis obyektlari uchun klass), keyingi vazifani esa `rails/port/TASK.md` fayliga yozadi.

`bridge` mavjud metodni hech qachon ustidan yozmaydi.

---
title: "Bridge"
description: "Buat kerangka Ruby untuk satu fungsi dari aplikasi asli."
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

Unit adalah fungsi-fungsi aplikasi asli: aturan harga, parser, validator, formatter. `bridge`
menulis kerangka Ruby di `rails/app/services/<module>.rb` (method module, atau class untuk service
object yang stateless) dan task berikutnya di `rails/port/TASK.md`.

`bridge` tidak pernah menimpa method yang sudah ada.

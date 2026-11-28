---
title: "Rules"
description: "Perilaku yang Anda koreksi, dipatuhi oleh setiap bagian berikutnya."
---

# Rules

```sh
ruby-anything rules <repo>                    # list the rules
ruby-anything rules <repo> --add "<rule>"     # add one
```

Saat Anda mengoreksi perilaku port, agent langsung menambahkannya sebagai rule. Setiap bagian
berikutnya membaca rule-rule ini sebelum menulis kode, sehingga kesalahan yang sama tidak terulang.
Rule disimpan di `rails/port/RULES.md`.

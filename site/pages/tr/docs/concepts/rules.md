---
title: "Kurallar"
description: "Düzelttiğin davranış, sonraki her parça tarafından korunur."
---

# Kurallar

```sh
ruby-anything rules <repo>                    # list the rules
ruby-anything rules <repo> --add "<rule>"     # add one
```

Port'un davranışını düzelttiğinde agent bunu hemen bir kural olarak ekler. Sonraki her parça kod
yazmadan önce kuralları okur; böylece aynı hata iki kez yapılmaz. Kurallar
`rails/port/RULES.md` içinde durur.

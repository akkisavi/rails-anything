---
title: "Qaydalar"
description: "Düzəltdiyiniz davranış, sonrakı hər hissə tərəfindən saxlanılır."
---

# Qaydalar

```sh
ruby-anything rules <repo>                    # list the rules
ruby-anything rules <repo> --add "<rule>"     # add one
```

Portun davranışını düzəltdiyiniz zaman agent bunu dərhal qayda kimi əlavə edir. Sonrakı hər hissə
kod yazmazdan əvvəl qaydaları oxuyur, beləliklə eyni səhv iki dəfə edilmir. Qaydalar
`rails/port/RULES.md` faylında saxlanılır.

---
title: "Töhfə vermək"
description: "Rails Anything layihəsinə necə töhfə vermək olar."
---

# Töhfə vermək

[GitHub](https://github.com/akkisavi/rails-anything) üzərindən problemlər və pull request-lər qəbul edilir.

Pull request açmazdan əvvəl:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Nəticələri heç vaxt saxtalaşdırmayın.** Mövcud olmayan funksiyalar üçün koda yazılmış rəqəmlər və ya UI istifadə etməyin; tamamlanmamış işləri «planlaşdırılır» kimi qeyd edin.
- Gate semantikasını dəyişmək üçün test və `docs/decisions.md` faylında qeyd lazımdır.
- Dil əlavə etmək üçün recorder, reyestr qeydi və testlər lazımdır: repozitoriyadakı `docs/ADDING_A_LANGUAGE.md` faylına baxın.

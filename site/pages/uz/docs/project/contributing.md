---
title: "Hissa qo'shish"
description: "Rails Anything loyihasiga qanday hissa qo'shish mumkin."
---

# Hissa qo'shish

[GitHub](https://github.com/akkisavi/rails-anything) orqali issue va pull requestlar yuborishingiz mumkin.

Pull request ochishdan oldin:

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **Natijalarni hech qachon soxtalashtirmang.** Mavjud bo'lmagan funksiyalar uchun qattiq kodlangan raqamlar yoki interfeys qo'ymang; tugallanmagan narsalarni "rejalashtirilgan" deb belgilang.
- Gate semantikasini o'zgartirish uchun spec va `docs/decisions.md` faylida qayd kerak.
- Til qo'shish uchun recorder, registry yozuvi va speclar kerak: repository'dagi `docs/ADDING_A_LANGUAGE.md` fayliga qarang.

---
title: "Analyze"
description: "Migratsiyani rejalashtiring: route, shablon, to'lqinlardagi funksiyalar, bog'liqliklar va qarorlar."
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` faqat hisobot beradi. Bu oddiy buyruq, shuning uchun hisobot token sarflamaydi. Unda quyidagilar keltiriladi:

- repository'dan aniqlangan tillar va frameworklar;
- [to'lqinlar](/uz/docs/concepts/the-loop#to'lqinlar) bo'yicha guruhlangan route, shablon va funksiyalar hamda `start_here` unit'lari;
- har bir bog'liqlik va uning Rails'dagi muqobili; muqobil bo'lmasa, `rails: null`;
- har bir unit uchun `file:line` ko'rinishidagi xavflar;
- siz bilan hal qilinadigan qarorlar va har biri uchun tavsiya.

Rails'da muqobili bo'lmagan bog'liqlik hech qachon indamay qo'lda yaratilmaydi: uni birlamchi manbalar asosida o'rganing va alohida belgilang.

---
title: "Lift va o'tish"
description: "Hech narsa asl ilovaga qaytmagach, proksini olib tashlang va o'tishni bajaring."
---

# Lift va o'tish

Asl ilovaga qaytish ulushi 0 bo'lsa va barcha unit'lar `gate`dan o'tsa:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Natijada sof Rails ilovasi qoladi.

## Lift'dan keyin

Rails ilovasi endi asl tuzilmani takrorlashi shart emas. Keyin uni qayta shakllantirish mumkin (RESTful resurslar, concern'lar, form object'lar, asl ilova polling ishlatgan joyda Turbo Streams): har safar bitta o'zgarish va undan keyin muvaffaqiyatli replay bilan.

## O'tish

O'tish vaqtini siz belgilaysiz. Asl ilova ishlab chiqilayotgan paytda CI'da `app replay`, `bin/rails test` va `drift`ni ishlatishda davom eting. Faqat siz bajara oladigan qadamlar (DNS, sirlar, production deploy, asl ilovani tugatish) uchun agent `rails/port/cutover.sh` yozadi: interaktiv skript har safar bitta qadamni ko'rsatadi va har birida orqaga qaytish yo'lini taklif qiladi.

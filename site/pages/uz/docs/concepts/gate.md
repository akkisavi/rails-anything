---
title: "Gate"
description: "Tugallangan degani gate'dan o'tgan degani."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Unit gate nimalarni tekshiradi

- unit yozib olingan va yozuv o'zgartirilmagan (`cases.jsonl` tahrirlangan bo'lsa, tekshiruv o'tmaydi);
- yozuv yangi (asl kod o'zgargan bo'lsa, qayta yozib oling);
- Ruby sintaksisi to'g'ri va metod aniqlangan;
- `NotImplementedError` / `TODO` stublari va debugger chaqiruvlari yo'q;
- natijalar hisoblab chiqariladi: yozilgan javoblarni kodga kiritish tekshiruvdan o'tmaydi;
- portning satrlari soni asl kodnikidan ko'pi bilan 3 baravar va yana 50 ta ko'p;
- asl koddagi har bir `raise` / `throw` kamida bitta yozilgan holatda bajariladi (gate ko'rsatganda `record --inputs` bilan holat qo'shing);
- testlar va assertionlar soni oxirgi muvaffaqiyatli gate'dagidan kam emas;
- rubocop toza;
- barcha yozilgan holatlar mos keladi.

Muvaffaqiyatsiz tekshiruvning har birida `fix` bor: avval uni bajaring.

## CI'da

Birga taqdim etilgan GitHub Action har bir pull requestda `gate`ni ishga tushiradi: [CI](/uz/docs/reference/ci)ga qarang.

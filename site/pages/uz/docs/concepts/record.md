---
title: "Record"
description: "Asl funksiya qaytaradigan, chiqaradigan va chop etadigan natijalarni yozib oling."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` asl funksiyani yaratilgan va berilgan kirishlar bilan ishga tushiradi, har bir chaqiruv qaytargan qiymat, chiqargan xato va chop etgan matnni `rails/port/cases/*.jsonl` fayllariga saqlaydi. Ushbu holatlar ko'chirilgan kod mos kelishi kerak bo'lgan spec'dir.

## Testlaringiz holatlarga aylanadi

`--from-tests -- <test command>` funksiya instrumentatsiya qilingan holda asl testlar to'plamini ishga tushiradi (Python, TypeScript, JavaScript); har bir alohida chaqiruv yaratilgan holatlar yonida holatga aylanadi (faqat ularni olish uchun `--no-generate`). Keyin manba fayl, hatto dastur yiqilganda ham, baytma-bayt tiklanadi.

## Soat

Funksiya soatni o'qisa (`datetime.now`, `Date.now`, `time.time`, `date.today`), `--pin-clock` bilan yozib oling. Shunda asl kod 2026-01-01T00:00:00Z vaqtini ko'radi, `diff` esa ko'chirilgan kodni `Time.now`, `Date.today` va `DateTime.now` ayni shu vaqtda muzlatilgan holda ishga tushiradi.

Tasodifiy sonlar turli tillarda mos kela olmaydi: buning o'rniga tasodifiy qiymatni argument qiling (yoki generatorni inject qiling).

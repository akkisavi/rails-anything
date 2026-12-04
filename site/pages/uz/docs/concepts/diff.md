---
title: "Diff, ma'lum farqlar va drift"
description: "Yozib olingan holatlarni Ruby portida qayta ijro eting."
---

# Diff, ma'lum farqlar va drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` har bir yozilgan holatni Ruby portida qayta ijro etadi. Natija **N/N** bo'lishi kerak. U nomosliklarni guruhlaydi va har birining birinchi farq joyini ko'rsatadi. Nomoslik — xatti-harakat farqi: yozuvni emas, portni tuzating.

## Qiymatlar qanday taqqoslanadi

- Xato oilalari tillar o'rtasida moslanadi: `ValueError` / `IllegalArgumentException` / `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`; `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException` -> `ZeroDivisionError`; oddiy `Error` / `RuntimeException` -> `RuntimeError`.
- Xabarlar faqat `diff --messages` bilan taqqoslanadi.
- Sonlar o'z turini saqlaydi: `diff` `1` va `1.0` ni farqlaydi.

## To'xtab qolish

Portga ketma-ket uchta o'zgartirish kiritilganda yangi mos holat chiqmasa, `diff` port **to'xtab qolganini** bildiradi. Tahrirlashni to'xtating, qolgan nomosliklarni foydalanuvchiga ko'rsating va so'rang: u yetishmayotgan qoidani bilishi mumkin.

## Ma'lum farqlar

Port xatti-harakatni, shu jumladan xatolarni saqlaydi. Ma'lum xatoni qanday bo'lsa shunday ko'chiring; `gate` o'tgach, foydalanuvchi roziligi bilan uni alohida o'zgarishda tuzating va o'zgartirgan har bir holatni `rails/port/known-diffs.jsonl` (`{"unit", "args", "actual", "reason"}`) fayliga yozing.

## Drift

```sh
rails-anything drift <repo>
```

Asl loyiha o'zgarishda davom etyaptimi? `drift` asl kodni har bir yozilgan unit va HTTP/CLI holatida qayta ishga tushiradi, endi boshqacha javob beradigan holatlarni va hech bir holatda yozilmagan route'larni sanaydi. Har bir drift bo'lgan unit uchun yana `record`, keyin `diff` ishlating: yangi nomosliklar asl loyihada nima o'zgarganini ko'rsatadi.

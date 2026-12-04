---
title: "Rails Anything nima"
description: "Ilovani Ruby on Rails'ga qismma-qism ko'chiring va har qadamda asl nusxa bilan tekshiring."
---

# Rails Anything nima

Rails Anything TypeScript, JavaScript, Python, Go, Java/Spring Boot, Kotlin, C#, PHP, Rust yoki Swift'da yozilgan ilovani Hotwire (Turbo + Stimulus), Tailwind CSS va daisyUI bilan **Ruby on Rails 8**'ga ko'chiradi. U buni qismma-qism bajaradi va har bir qism asl nusxadek ishlashini isbotlaydi.

Ruby kodini sizning dasturlash agentingiz yozadi. Rails Anything unga ishonchli asos beradi: spec — testlar yoki kodni kimningdir talqin qilishi emas, balki asl ilovaning **yozib olingan xatti-harakati**.

## Nima qiladi va nima qilmaydi

Rails Anything kodni tarjima qilmaydi. U agent taxmin qila olmaydigan narsalarni beradi:

- **reja**: `analyze` til, framework, route, shablon va funksiyalarni to'lqinlarda, barcha bog'liqliklarni Rails muqobili bilan va siz bilan hal qilinadigan qarorlarni sanaydi;
- **yozuv**: `record` asl funksiyalarni yaratilgan va berilgan kirishlarda ishga tushiradi, `app record` esa har bir HTTP so'rov (yoki CLI chaqiruv) javobini, yon ta'sirlari bilan birga saqlaydi;
- **ishlaydigan ilova**: front door Rails'ni asl ilova oldiga qo'yadi va Rails hali boshqarmaydigan har bir route'ni proksilaydi, shuning uchun ilova butun jarayon davomida ishlaydi;
- **xulosa**: `diff` va `app replay` Rails portini yozuv bilan solishtiradi; qism faqat `gate` o'tganda tayyor hisoblanadi.

## Tugallanganlik mezoni

Testlaringiz emas, xatti-harakat. Qism `gate` o'tganda tugallangan: yozilgan barcha holatlar mos keladi, tahrirlangan yozuvlar, stublar, portga yopishtirilgan yozilgan javoblar, yozilmagan xato yo'llari, avvalgidan kam testlar, rubocop va brakeman tekshiruvlari o'tadi. O'zingizning `bin/rails test` ham ishga tushadi.

## Fayllar qayerda

U yozadigan hamma narsa `<repo>/rails/` ichida: Rails ilovasi va reja, qarorlar, lug'at, qoidalar, yozilgan holatlar hamda port xaritasi joylashgan `rails/port/`. Asl loyiha hech qachon o'zgartirilmaydi.

## Keyingi qadam

- [Tez boshlash](/uz/docs/introduction/quick-start)
- [Sikl](/uz/docs/concepts/the-loop)
- [Butun ilovani ko'chirish](/uz/docs/whole-apps/overview)

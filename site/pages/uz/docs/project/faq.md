---
title: "Ko'p so'raladigan savollar"
description: "Rails Anything haqida ko'p so'raladigan savollar."
---

# Ko'p so'raladigan savollar

## Kodimni tarjima qiladimi?

Yo'q. Ruby kodini sizning dasturlash agentingiz yozadi. Rails Anything asl ilovaning xatti-harakatini yozib oladi, ilovani Rails front door ortida ishlatib turadi va har bir qism qachon mos kelishini aytadi.

## Asl loyihani o'zgartiradimi?

Yo'q. U yozadigan hamma narsa `<repo>/rails/` ichida bo'ladi. `--from-tests` testlar ishlayotgan vaqtda manba faylga instrumentatsiya qo'shadi va keyin uni baytma-bayt tiklaydi.

## Ilovamda ishlatish xavfsizmi?

Yozib olish asl ilovaning haqiqiy kodini ishga tushiradi. Nusxada va test ma'lumotlar bazasi (`--db-reset`) bilan ishlang. Uni hech qachon production ma'lumotlariga yo'naltirmang.

## Nima uchun Rails, Hotwire va daisyUI?

Ular standart maqsad stekidir: Turbo va Stimulus yordamida serverda render qilingan HTML, Tailwind va daisyUI bilan bezatilgan. ADRlaringizda boshqacha tanlash mumkin.

## G'oya qayerdan kelgan?

Rails Anything Erkam Yaman yaratgan [rust-anything](https://github.com/erkamyaman/rust-anything) loyihasidan ilhomlangan; u ilovalarni xuddi shu usulda Rust'ga ko'chiradi. Kodni Rust'ga o'tkazayotgan bo'lsangiz, undan foydalaning.

---
title: "Sikl"
description: "Migratsiya qanday davom etadi: reja, yozuv, front door, port, diff, gate, lift."
---

# Sikl

Asl loyiha ishonchli manba bo'lib qoladi. Migratsiya har bir qism uchun bir xil qadamlardan o'tadi, `rails-anything go` esa sizga (yoki agentingizga) keyingi qadamni aytadi.

1. **Reja**: `analyze` to'lqinlar va qarorlar bilan `rails/port/PLAN.md` yozadi. Siz qarorlarni hal qilasiz; ular `rails/port/DECISIONS.md` fayliga ADR sifatida yoziladi.
2. **Yozib olish**: `app record` butun ilovaning javoblarini, `record` esa alohida funksiyalarning qaytargan qiymati, xatosi va chop etgan matnini yozadi.
3. **Front door**: `app front-door` Rails'ni asl ilova oldiga qo'yadi. Rails hali boshqarmaydigan barcha route'lar asl ilovaga proksilanadi, shuning uchun ilova ishlashda davom etadi.
4. **Port**: agentingiz bir vaqtda bitta route yoki unit'ni ko'chiradi: `bridge` Ruby skeletini yaratadi, agent Ruby kodini yozadi.
5. **Tekshirish**: `diff` (unit'lar) va `app replay` (route'lar) portni yozuv bilan solishtiradi.
6. **Gate**: qism `gate` o'tganda tayyor.
7. **Lift**: hech narsa asl ilovaga qaytmasa, `app lift` proksini olib tashlaydi.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Har bir ishga tushirish keyingi bosqichga o'tadi va keyingi vazifani `rails/port/TASK.md` fayliga yozadi. Birinchi ishga tushirish tahlil qiladi va qarorlaringiz uchun to'xtaydi; `go` `DECISIONS.md` faylida kamida bitta ADR bo'lguncha kutadi.

## To'lqinlar

`analyze` route controlleridan oldin uning modellari va servislari Ruby'da bo'lishi uchun ishni eng quyi to'lqindan boshlab tartiblaydi:

| To'lqin | Nima ko'chiriladi |
|---|---|
| 1 | Modellar |
| 2 | Biznes mantiqi |
| 3 | Route va controllerlar |
| 4 | View'lar |
| 5 | Job va mailerlar |
| 6 | Lift |

Bir to'lqindagi unit'lar bir-biriga bog'liq emas, shuning uchun to'lqinni parallel ko'chirish mumkin.

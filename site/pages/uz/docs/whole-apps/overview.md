---
title: "Butun ilovani ko'chirish"
description: "Asl ilovadan mustaqil Rails 8 ilovasigacha, har bir qadamda ishlab turadi."
---

# Butun ilovani ko'chirish

Maqsad: asl ilova bajargan ishlarni bajaradigan mustaqil Rails 8 ilovasi (Hotwire, Tailwind, daisyUI); asl ilova faqat ma'lumot uchun saqlanadi. Ilova har bir qadamda ishlashda davom etadi:

1. **Batafsil kelishish**: port bog'liq bo'lgan barcha qarorlar siz bilan hal qilinadi va `rails/port/DECISIONS.md` fayliga ADR sifatida yoziladi.
2. Butun ilovani HTTP yoki CLI orqali **yozib olish**: [Yozib olish va qayta ijro](/uz/docs/whole-apps/record-replay).
3. **Front door**: kirish nuqtasi Rails'ga tegishli bo'ladi va hali ko'chirilmagan qismlar proksilanadi: [Front door va wire](/uz/docs/whole-apps/front-door).
4. **Route'larni birma-bir ko'chirish**, eng quyi to'lqindan boshlab va har biridan keyin qayta ijro etib.
5. Hech narsa asl ilovaga qaytmasa, **lift**: [Lift va o'tish](/uz/docs/whole-apps/lift).

## Qarorlar

- **Tuzilish va qamrov**: qaysi kirish nuqtalari, barcha funksiyalarmi yoki foydalanilmaydiganlarini olib tashlashmi, admin qismlari, API'lar.
- **Frontend**: har bir sahifani ERB + Turbo + Stimulus + daisyUI bilan qayta yaratish (standart); qaysi mavzu.
- **Moslik mezoni**: JSON aniq (standart); HTML ko'rinadigan matn (standart), faqat status yoki aniq.
- **Ma'lumotlar**: avval ayni ma'lumotlar bazasi va jadvallar yoki ma'lumot migratsiyasi bilan yangi sxema.
- **Autentifikatsiya va sessiyalar**: ishlashda davom etishi kerak bo'lgan parol hash formati, cookie va API tokenlari.
- **Moslik**: URL, JSON maydon nomlari, status kodlari, muhit o'zgaruvchilari, yuklamalar, webhook va email'lar.
- **Fon ishlari va real vaqt**: Solid Queue'da Active Job; Action Cable / Turbo Streams.
- **Nazorat nuqtalari va o'tish**: qachon sizning roziligingizni kutish va deploy manzili.

## Xarita

Butun ilovani ko'chirish bir sessiyadan uzoq davom etadi, shuning uchun `rails/port/MAP.md` ma'lumotni sessiyalar o'rtasida saqlaydi: maqsad, ADR indeksi, holati (`open`, `claimed`, `done`) bilan har bir route va unit, ochiq savollar va qamrovdan tashqaridagilar. `rails-anything app status <repo> --write` o'lchangan ma'lumotlardan `rails/port/PORT_MAP.md` faylini yaratadi.

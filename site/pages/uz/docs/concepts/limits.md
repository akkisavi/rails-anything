---
title: "Nimalarni aniqlay olmaydi"
description: "Gate'dan o'tish nimani isbotlaydi va nimani isbotlamaydi."
---

# Nimalarni aniqlay olmaydi

O'tish Rails'ga ko'chirilgan ilova yozib olingan barcha holatlarga mos kelishini bildiradi, xolos.

- **Yozib olinmagan xatti-harakat** tekshirilmaydi. Har bir sahifa, forma, xato yo'li va tizimga kirilgan holat uchun holatlar qo'shing; `gate` hech bir holat yetib bormaydigan `raise`/`throw` satrlarini ko'rsatadi.
- **Tasodifiylik** tillar o'rtasida mos kelmaydi. Tasodifiy qiymatni argumentga aylantiring.
- **Vaqt** faqat `--pin-clock` bilan mos keladi.
- **Platforma farqlari** (errno kodlari, yo'l qoidalari) asl va ko'chirilgan ilova turli operatsion tizimlarda ishlaganda haqiqiy tafovut sifatida ko'rinishi mumkin.
- **Float yig'indisi**: CPython 3.12+ kompensatsiyalangan yig'indidan foydalanadi, Ruby `Array#sum` esa uni bitma-bit takrorlamaydi.
- **HTML** odatda ko'rinadigan matn bo'yicha taqqoslanadi: belgilashni o'zgartirish mumkin, matnni esa yo'q.

---
title: "Yozib olish va qayta ijro"
description: "Har bir HTTP so'rovining javobini, yon ta'sirlari bilan birga yozib oling va Rails orqali qayta ijro eting."
---

# Yozib olish va qayta ijro

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Ishga tushirish buyrug'i `PORT`ni o'qiydi yoki `{port}`dan foydalanadi (qat'iy bo'lsa, `--port`). Parametrsiz GET route'lar koddan aniqlanadi; qolgan hammasi `inputs.jsonl`dan olinadi (har bir satrda `{"name", "method", "path", "headers", "body"}`).

Har bir holat status, yo'naltirishlar, JSON va sahifa matnini saqlaydi. **Har bir GET ikki marta ishlaydi**: ishlashlar orasida o'zgaradigan qiymatlar `[..]` wildcard'iga aylanadi.

## Yon ta'sirlar

Kartadan pul yechishni yoki chek yuborishni unutgan port tekshiruvdan o'tmasligi kerak:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` ilovaning o'z sozlamasini har bir chaqiruvni yozadigan mahalliy o'rinbosarga yo'naltiradi: `http`, `smtp`, `smtp_host` va `smtp_port`. `--db-dump` har bir GET bo'lmagan so'rovdan so'ng ishlaydi va uning satrlari holatning bir qismidir. Replay Rails ilovasi uchun ham shu o'zgaruvchilarni o'rnatadi; ilova ularni o'qishi kerak.

## CLI ilovalari

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Chaqiruvlarni `cli.jsonl` faylida sanang (`{"name", "args": [...], "stdin", "env"}`). Har biri repository'ning vaqtinchalik nusxasida ikki marta ishlaydi; chiqish kodi, stdout, stderr va yozilgan fayllar holatni tashkil qiladi.

## Qayta ijro

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Sahifalar ko'rinadigan matn bo'yicha taqqoslanadi: belgilash yangi bo'lsa ham, har bir sarlavha, yorliq, narx va bo'sh holat saqlanishi kerak. JSON aniq mos kelishi kerak.

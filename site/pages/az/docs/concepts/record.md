---
title: "Record"
description: "Orijinal funksiyanın nə qaytardığını, hansı xətanı atdığını və nə çap etdiyini qeydə alın."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` orijinalı yaradılmış və verilmiş girişlərlə işə salır və hər çağırışın nə qaytardığını,
hansı xətanı atdığını və nə çap etdiyini `rails/port/cases/*.jsonl` fayllarına saxlayır. Bu
hallar portun uyğun gəlməli olduğu spesifikasiyadır.

## Testləriniz hallara çevrilir

`--from-tests -- <test command>` orijinalın öz test dəstini funksiya instrumentasiya edilmiş
halda işə salır (Python, TypeScript, JavaScript) və onun etdiyi hər fərqli çağırış yaradılmış
halların yanında yeni hala çevrilir (yalnız bunlar üçün `--no-generate`). Mənbə faylı sonradan,
hətta çökmədən sonra da, bayt-bayt bərpa olunur.

## Saat

Funksiya saatı oxuyursa (`datetime.now`, `Date.now`, `time.time`, `date.today`), `--pin-clock`
ilə qeydə alın. Bu zaman orijinal 2026-01-01T00:00:00Z görür, `diff` isə portu `Time.now`,
`Date.today` və `DateTime.now` eyni anda dondurulmuş halda işə salır.

Təsadüfi ədədlər dillər arasında uyğun gələ bilməz: bunun əvəzinə təsadüfi dəyəri arqumentə
çevirin (və ya generator inject edin).

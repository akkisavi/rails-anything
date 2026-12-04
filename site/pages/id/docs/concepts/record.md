---
title: "Record"
description: "Rekam apa yang dikembalikan, di-raise, dan dicetak oleh fungsi asli."
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` menjalankan aplikasi asli dengan input yang dibuat otomatis maupun yang diberikan, lalu
menyimpan apa yang dikembalikan, di-raise, dan dicetak oleh setiap pemanggilan ke
`rails/port/cases/*.jsonl`. Case-case ini adalah spesifikasi yang harus dicocokkan oleh port.

## Test Anda menjadi case

`--from-tests -- <test command>` menjalankan test suite milik aplikasi asli dengan fungsi yang sudah
diinstrumentasi (Python, TypeScript, JavaScript), dan setiap pemanggilan berbeda yang terjadi
menjadi case di samping case yang dibuat otomatis (`--no-generate` untuk hanya memakai case dari
test). File sumber dipulihkan byte demi byte setelahnya, termasuk setelah crash.

## Jam

Jika fungsi membaca jam (`datetime.now`, `Date.now`, `time.time`, `date.today`), rekam dengan
`--pin-clock`. Aplikasi asli kemudian melihat 2026-01-01T00:00:00Z, dan `diff` menjalankan port
dengan `Time.now`, `Date.today`, dan `DateTime.now` dibekukan pada saat yang sama.

Angka acak tidak bisa dicocokkan lintas bahasa: jadikan nilai acak sebagai argumen (atau inject
sebuah generator).

---
title: "Yang tidak bisa dideteksi"
description: "Apa yang dibuktikan oleh lolosnya gate, dan apa yang tidak."
---

# Yang tidak bisa dideteksi

Lolos berarti hasil port Rails cocok dengan setiap case yang direkam, tidak lebih.

- **Perilaku yang tidak terekam** tidak diperiksa. Tambahkan case untuk setiap halaman, form, jalur
  error, dan kondisi saat login; `gate` menyebutkan baris `raise`/`throw` yang tidak dijangkau case
  mana pun.
- **Keacakan** tidak bisa dicocokkan lintas bahasa. Jadikan nilai acak sebagai argumen.
- **Waktu** hanya cocok dengan `--pin-clock`.
- **Perbedaan platform** (kode errno, aturan path) bisa muncul sebagai diff sungguhan jika aplikasi
  asli dan port berjalan di sistem operasi yang berbeda.
- **Penjumlahan float**: CPython 3.12+ memakai compensated summation, yang tidak direproduksi
  bit demi bit oleh `Array#sum` di Ruby.
- **HTML** secara default dibandingkan berdasarkan teks yang terlihat: perubahan markup bebas,
  perubahan kata-kata tidak.

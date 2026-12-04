---
title: "Diff, known diff, dan drift"
description: "Putar ulang case yang terekam terhadap hasil port Ruby."
---

# Diff, known diff, dan drift

```sh
rails-anything diff <repo> <unit-id>
```

`diff` memutar ulang setiap case yang terekam terhadap hasil port Ruby. Hasilnya harus **N/N**.
Ketidakcocokan dikelompokkan, dan untuk masing-masing ditunjukkan di mana perbedaan pertamanya.
Ketidakcocokan berarti ada perbedaan perilaku: perbaiki port-nya, jangan pernah rekamannya.

## Cara nilai dibandingkan

- Keluarga error dipetakan lintas bahasa: `ValueError` / `IllegalArgumentException` /
  `ArgumentException` -> `ArgumentError`; `KeyError` / `NoSuchElementException` -> `KeyError`;
  `IndexError` / `IndexOutOfBounds` -> `IndexError`; `ZeroDivisionError` / `ArithmeticException`
  -> `ZeroDivisionError`; `Error` / `RuntimeException` biasa -> `RuntimeError`.
- Pesan error hanya dibandingkan dengan `diff --messages`.
- Angka mempertahankan tipenya: `diff` membedakan `1` dari `1.0`.

## Stalled

Jika tiga perubahan berturut-turut pada port tidak menambah satu pun case yang cocok, `diff`
menyatakan port itu **stalled**. Berhenti mengedit, tunjukkan ketidakcocokan yang tersisa kepada
pengguna, lalu tanyakan: mungkin mereka tahu rule yang belum ada.

## Known diff

Port mempertahankan perilaku, termasuk bug-nya. Port bug yang sudah diketahui apa adanya;
perbaiki dalam perubahan tersendiri setelah `gate` lolos, dengan mencatat setiap case yang berubah
di `rails/port/known-diffs.jsonl` (`{"unit", "args", "actual", "reason"}`) dan dengan persetujuan
pengguna.

## Drift

```sh
rails-anything drift <repo>
```

Aplikasi asli terus berubah? `drift` menjalankan ulang aplikasi asli pada setiap case unit dan case
HTTP/CLI yang terekam, lalu mendaftar mana yang sekarang menjawab berbeda, ditambah route yang
belum direkam oleh case mana pun. Untuk setiap unit yang mengalami drift, jalankan `record` lagi,
lalu `diff`: ketidakcocokan yang baru itulah perubahan di upstream.

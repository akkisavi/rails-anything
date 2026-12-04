---
title: "Gate"
description: "Selesai berarti gate lolos."
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## Yang diperiksa gate untuk satu unit

- unit sudah direkam, dan rekamannya tidak diubah (`cases.jsonl` yang diedit akan gagal);
- rekamannya masih baru (jika aplikasi asli berubah, rekam ulang);
- sintaks Ruby valid dan method-nya terdefinisi;
- tidak ada stub `NotImplementedError` / `TODO` dan tidak ada pemanggilan debugger;
- hasil benar-benar dihitung: jawaban rekaman yang ditulis langsung ke dalam kode akan gagal;
- panjang port paling banyak 3x jumlah baris aplikasi asli ditambah 50;
- setiap `raise` / `throw` di aplikasi asli dijangkau oleh case yang terekam (tambahkan dengan
  `record --inputs` jika gate menyebutkannya);
- jumlah test dan assertion tidak pernah kurang dari saat gate terakhir lolos;
- rubocop bersih;
- setiap case yang terekam cocok.

Setiap pemeriksaan yang gagal menyertakan `fix`: jalankan itu terlebih dahulu.

## Di CI

GitHub Action bawaan menjalankan `gate` pada setiap pull request: lihat [CI](/id/docs/reference/ci).

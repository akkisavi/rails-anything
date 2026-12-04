---
title: "Lift dan cut-over"
description: "Hapus proxy setelah tidak ada lagi yang jatuh kembali ke aplikasi asli, lalu lakukan cut-over."
---

# Lift dan cut-over

Ketika fallback rate sudah 0 dan setiap unit lolos `gate`:

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

Yang tersisa adalah aplikasi Rails murni.

## Setelah lift

Aplikasi Rails tidak lagi harus meniru struktur aplikasi asli. Tahap penataan ulang (resource
RESTful, concern, form object, Turbo Stream di tempat aplikasi asli melakukan polling) bisa
menyusul, satu perubahan pada satu waktu dengan replay tetap lolos setelah setiap perubahan.

## Cut-over

Anda yang menentukan cut-over. Biarkan `app replay`, `bin/rails test`, dan `drift` tetap berjalan
di CI selama aplikasi asli masih dikembangkan. Untuk langkah-langkah yang hanya bisa Anda lakukan
(DNS, secret, deploy ke production, mempensiunkan aplikasi asli), agent menulis
`rails/port/cutover.sh`: script interaktif yang memandu satu langkah demi satu langkah dan
menawarkan cara untuk kembali di setiap langkah.

---
title: "Front door dan wire"
description: "Tempatkan Rails di depan aplikasi asli dan pindahkan route satu per satu."
---

# Front door dan wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` membuat aplikasi Rails di `rails/`, menambahkan daisyUI, dan memasang middleware Rack
kecil yang mem-proxy setiap request yang belum ditangani Rails ke aplikasi asli
(`RAILS_ANYTHING_ORIGINAL_URL`).

**Fallback rate** adalah persentase case terekam yang masih dijawab oleh aplikasi asli. Angka ini
hanya bisa turun.

## Wire sebuah route

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Satu per method dan path (`ANY /admin/*` untuk prefix). Setiap route yang sudah di-wire punya kill
switch: `RAILS_ANYTHING_UNIT_<NAME>=original` mengembalikannya ke aplikasi asli.

Untuk setiap route: port unit yang dipanggilnya, model pada tabel yang sama, action controller
dengan path, params, status code, redirect, dan bentuk JSON yang sama, lalu view-nya. Wire route
tersebut, dan `app replay` harus kembali 100% dengan fallback rate yang lebih rendah.

## Tool CLI

Front door untuk CLI adalah `rails/bin/<name>`: perintah yang di-wire dengan `app wire <repo> <unit> --command
<name>` berjalan di Rails, sedangkan pemanggilan lainnya menjalankan aplikasi asli lewat exec.

## Status

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

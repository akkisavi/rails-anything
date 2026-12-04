---
title: "Record dan replay"
description: "Rekam jawaban setiap request HTTP, termasuk side effect, lalu putar ulang lewat Rails."
---

# Record dan replay

```sh
rails-anything app record <repo> --http --inputs rails/port/app-cases/inputs.jsonl \
  --db-reset "<command that resets the test database>" -- <command that starts the original>
rails-anything app replay <repo> --original     # the original must pass its own recording 100%
```

Perintah start membaca `PORT` atau memakai `{port}` (`--port` jika port-nya tetap). Route GET tanpa
parameter ditemukan dari kode; selebihnya berasal dari `inputs.jsonl`
(`{"name", "method", "path", "headers", "body"}` per baris).

Setiap case menyimpan status, redirect, JSON, dan teks halaman. **Setiap GET dijalankan dua
kali**: nilai yang berubah di antara kedua run menjadi wildcard `[..]`.

## Side effect

Port yang lupa menagih kartu atau mengirim struk harus gagal:

```sh
rails-anything app record <repo> --http --inputs ... \
  --effect-env PAYMENT_API_URL=http,SMTP_HOST=smtp_host,SMTP_PORT=smtp_port \
  --db-dump "sqlite3 db.sqlite3 .dump" --db-reset "<reset command>" -- <start command>
```

`--effect-env NAME=KIND` mengarahkan setting milik aplikasi ke pengganti lokal yang merekam setiap
pemanggilan: `http`, `smtp`, `smtp_host`, dan `smtp_port`. `--db-dump` dijalankan setelah setiap
request non-GET, dan baris-baris hasilnya menjadi bagian dari case. Replay mengatur variabel yang
sama untuk aplikasi Rails, yang juga harus membacanya.

## Aplikasi CLI

```sh
rails-anything app record <repo> --cli --inputs rails/port/app-cases/cli.jsonl -- python tool.py
```

Daftarkan pemanggilan di `cli.jsonl` (`{"name", "args": [...], "stdin", "env"}`). Masing-masing
dijalankan dua kali di salinan sementara repo; exit code, stdout, stderr, dan file yang ditulisnya
menjadi case.

## Replay

```sh
rails-anything app replay <repo>               # every case through Rails
rails-anything app replay <repo> --case <name> # one case
```

Halaman dibandingkan berdasarkan teks yang terlihat, jadi markup boleh baru, tetapi setiap
heading, label, harga, dan empty state harus tetap ada. JSON harus cocok persis.

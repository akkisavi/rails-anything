---
title: "Port seluruh aplikasi"
description: "Dari aplikasi asli ke aplikasi Rails 8 yang berdiri sendiri, tetap berjalan di setiap langkah."
---

# Port seluruh aplikasi

Tujuannya: aplikasi Rails 8 yang berdiri sendiri (Hotwire, Tailwind, daisyUI) dan melakukan apa
yang dilakukan aplikasi asli, dengan aplikasi asli hanya disimpan sebagai referensi. Aplikasi tetap
bisa dijalankan di setiap langkah:

1. **Grill**: setiap keputusan yang menentukan port disepakati dengan Anda dan ditulis sebagai ADR
   di `rails/port/DECISIONS.md`.
2. **Record** seluruh aplikasi lewat HTTP atau CLI: [Record dan replay](/id/docs/whole-apps/record-replay).
3. **Front door**: Rails memegang entry point dan mem-proxy apa yang belum di-port:
   [Front door dan wire](/id/docs/whole-apps/front-door).
4. **Port route demi route**, mulai dari wave terendah, dengan replay setelah setiap route.
5. **Lift** ketika tidak ada lagi yang jatuh kembali ke aplikasi asli: [Lift dan cut-over](/id/docs/whole-apps/lift).

## Keputusan-keputusan

- **Bentuk dan cakupan**: entry point mana saja, semua fitur atau buang yang sudah tidak dipakai,
  area admin, API.
- **Frontend**: bangun ulang setiap halaman sebagai ERB + Turbo + Stimulus + daisyUI (default);
  tema yang mana.
- **Standar kesetaraan**: JSON persis sama (default); HTML berdasarkan teks yang terlihat
  (default), hanya status, atau persis sama.
- **Data**: database dan tabel yang sama terlebih dahulu, atau schema baru dengan migrasi data.
- **Auth dan session**: format hash password, cookie, dan token API yang harus tetap berfungsi.
- **Kompatibilitas**: URL, nama field JSON, status code, env var, upload, webhook, email.
- **Pekerjaan background dan realtime**: Active Job di atas Solid Queue; Action Cable / Turbo Streams.
- **Checkpoint dan cut-over**: kapan berhenti untuk menunggu persetujuan Anda, dan target deploy.

## Peta

Port seluruh aplikasi berlangsung lebih lama dari satu sesi, jadi `rails/port/MAP.md` membawanya
dari sesi ke sesi: tujuan, indeks ADR, setiap route dan unit beserta statusnya (`open`, `claimed`,
`done`), pertanyaan yang masih terbuka, dan apa saja yang di luar cakupan.
`rails-anything app status <repo> --write` membuat `rails/port/PORT_MAP.md` dari hasil pengukuran.

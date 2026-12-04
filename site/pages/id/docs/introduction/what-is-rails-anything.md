---
title: "Apa itu Rails Anything"
description: "Migrasikan aplikasi ke Ruby on Rails sedikit demi sedikit, diperiksa terhadap aplikasi asli di setiap langkah."
---

# Apa itu Rails Anything

Rails Anything memigrasikan aplikasi yang ditulis dalam TypeScript, JavaScript, Python, Go,
Java/Spring Boot, Kotlin, C#, PHP, Rust, atau Swift ke **Ruby on Rails 8** dengan Hotwire (Turbo +
Stimulus), Tailwind CSS, dan daisyUI. Migrasi dilakukan bagian demi bagian, dan setiap bagian
dibuktikan berperilaku sama seperti aslinya.

Coding agent Anda yang menulis kode Ruby. Rails Anything memberinya acuan pasti: **perilaku yang
terekam** dari aplikasi asli adalah spesifikasinya, bukan test-nya dan bukan tafsiran siapa pun
atas kodenya.

## Apa yang dilakukan, dan apa yang tidak

Rails Anything tidak menerjemahkan kode. Ia menyediakan hal-hal yang tidak bisa ditebak oleh agent:

- **rencana**: `analyze` mendaftar bahasa, framework, route, template, dan fungsi dalam wave,
  setiap dependency beserta padanannya di Rails, dan keputusan yang perlu disepakati dengan Anda;
- **rekaman**: `record` menjalankan fungsi-fungsi aplikasi asli dengan input yang dibuat otomatis
  maupun yang diberikan, dan `app record` menyimpan jawaban setiap request HTTP (atau pemanggilan
  CLI), termasuk side effect;
- **aplikasi yang tetap berjalan**: front door menempatkan Rails di depan aplikasi asli dan
  mem-proxy setiap route yang belum ditangani Rails, sehingga aplikasi tetap berfungsi sepanjang
  waktu;
- **putusan**: `diff` dan `app replay` membandingkan hasil port Rails dengan rekaman, dan sebuah
  bagian baru dianggap selesai ketika `gate` lolos.

## Kapan dianggap selesai

Yang diukur adalah perilaku, bukan test Anda. Sebuah bagian selesai ketika `gate` lolos: setiap
case yang terekam cocok, dan semua pemeriksaan lolos, yaitu untuk rekaman yang diedit, stub,
jawaban rekaman yang ditempel ke dalam port, jalur error yang tidak terekam, jumlah test yang
berkurang, rubocop, dan brakeman. `bin/rails test` milik Anda juga ikut dijalankan.

## Lokasi file

Semua yang ditulis berada di `<repo>/rails/`: aplikasi Rails, dan `rails/port/` yang berisi
rencana, keputusan, glosarium, rule, case yang terekam, dan peta port. Aplikasi asli tidak pernah
diubah.

## Selanjutnya

- [Quick start](/id/docs/introduction/quick-start)
- [Loop](/id/docs/concepts/the-loop)
- [Port seluruh aplikasi](/id/docs/whole-apps/overview)

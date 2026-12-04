---
title: "FAQ"
description: "Pertanyaan umum tentang Rails Anything."
---

# FAQ

## Apakah kode saya diterjemahkan?

Tidak. Coding agent Anda yang menulis kode Ruby. Rails Anything merekam perilaku aplikasi asli,
menjaga aplikasi tetap berjalan di balik front door Rails, dan memberi tahu kapan setiap bagian
sudah cocok.

## Apakah aplikasi asli diubah?

Tidak. Semua yang ditulis berada di `<repo>/rails/`. `--from-tests` menginstrumentasi file sumber
selama test Anda berjalan, lalu memulihkannya byte demi byte setelahnya.

## Apakah aman dijalankan pada aplikasi saya?

Perekaman menjalankan kode asli yang sebenarnya. Bekerjalah pada salinan, dengan database test
(`--db-reset`). Jangan pernah mengarahkannya ke data production.

## Mengapa Rails, Hotwire, dan daisyUI?

Itu adalah stack target default: HTML yang di-render di server dengan Turbo dan Stimulus, dengan
styling dari Tailwind dan daisyUI. ADR Anda bisa memilih yang lain.

## Dari mana idenya?

Rails Anything terinspirasi dari [rust-anything](https://github.com/erkamyaman/rust-anything) karya
Erkam Yaman, yang memigrasikan aplikasi ke Rust dengan cara yang sama. Jika Anda memindahkan kode
ke Rust, gunakan itu.

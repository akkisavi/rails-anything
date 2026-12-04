---
title: "Loop"
description: "Bagaimana migrasi berjalan: plan, record, front door, port, diff, gate, lift."
---

# Loop

Aplikasi asli tetap menjadi sumber kebenaran. Migrasi melewati langkah-langkah yang sama untuk
setiap bagian, dan `rails-anything go` memberi tahu Anda (atau agent Anda) langkah mana yang
berikutnya.

1. **Plan**: `analyze` menulis `rails/port/PLAN.md` berisi wave dan keputusan. Anda menetapkan
   keputusannya; keputusan itu ditulis ke `rails/port/DECISIONS.md` sebagai ADR.
2. **Record**: `app record` merekam jawaban seluruh aplikasi; `record` merekam apa yang
   dikembalikan, di-raise, dan dicetak oleh fungsi tunggal.
3. **Front door**: `app front-door` menempatkan Rails di depan aplikasi asli. Setiap route yang
   belum ditangani Rails di-proxy ke aplikasi asli, sehingga aplikasi tetap berjalan.
4. **Port**: agent Anda mem-port satu route atau unit pada satu waktu: `bridge` membuat kerangka
   Ruby, agent menulis kode Ruby-nya.
5. **Verify**: `diff` (unit) dan `app replay` (route) membandingkan port dengan rekaman.
6. **Gate**: sebuah bagian selesai ketika `gate` lolos.
7. **Lift**: ketika tidak ada lagi yang jatuh kembali ke aplikasi asli, `app lift` menghapus proxy.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Setiap kali dijalankan, migrasi maju ke tahap berikutnya dan task berikutnya ditulis ke
`rails/port/TASK.md`. Run pertama melakukan analisis lalu berhenti menunggu keputusan Anda; `go`
menunggu sampai `DECISIONS.md` berisi setidaknya satu ADR.

## Wave

`analyze` mengurutkan pekerjaan dalam wave, dari yang terendah, sehingga model dan service sebuah
route sudah menjadi Ruby sebelum controller-nya:

| Wave | Yang dipindahkan |
|---|---|
| 1 | Model |
| 2 | Business logic |
| 3 | Route dan controller |
| 4 | View |
| 5 | Job dan mailer |
| 6 | Lift |

Unit dalam satu wave tidak saling bergantung, jadi satu wave bisa di-port secara paralel.

---
title: "CLI"
description: "Semua perintah rails-anything."
---

# CLI

| Perintah | Fungsinya |
|---|---|
| `rails-anything go [-- <start command>]` | Memajukan migrasi ke tahap berikutnya dan menulis `rails/port/TASK.md` |
| `rails-anything status [<repo>] [--json]` | Di mana migrasi berhenti: tahap, langkah berikutnya, unit yang belum selesai (hanya membaca; jalankan pertama kali di sesi baru) |
| `rails-anything analyze <repo>` | Rencana: route, template, fungsi dalam wave, dependency, keputusan |
| `rails-anything bridge <repo> <unit>` | Kerangka Ruby untuk satu fungsi di `app/services` |
| `rails-anything record <repo> <unit>` | Merekam fungsi asli pada edge case, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `rails-anything diff <repo> <unit>` | Memutar ulang case terhadap port Ruby (harus N/N) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Selesai berarti gate lolos |
| `rails-anything rules <repo> [--add "<rule>"]` | Perilaku yang Anda koreksi, dipatuhi oleh setiap bagian berikutnya |
| `rails-anything drift <repo>` | Apakah aplikasi asli sudah berubah sejak direkam? |
| `rails-anything app record <repo> --http -- <start command>` | Merekam seluruh aplikasi asli lewat HTTP (`--effect-env`, `--db-dump` untuk side effect) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Merekam tool CLI |
| `rails-anything app front-door <repo>` | Aplikasi Rails yang mem-proxy route yang belum di-port |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Menyerahkan sebuah route ke Rails (`--command <name>` untuk CLI) |
| `rails-anything app replay <repo>` | Memutar ulang setiap case HTTP lewat Rails (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback rate, route yang sudah di-wire, unit yang selesai |
| `rails-anything app lift <repo>` | Menghapus proxy setelah tidak ada lagi yang jatuh kembali ke aslinya |
| `rails-anything setup \| doctor \| mcp` | Instal untuk agent, periksa runtime, MCP server |

---
title: "CLI"
description: "Semua perintah ruby-anything."
---

# CLI

| Perintah | Fungsinya |
|---|---|
| `ruby-anything go [-- <start command>]` | Memajukan migrasi ke tahap berikutnya dan menulis `rails/port/TASK.md` |
| `ruby-anything status [<repo>] [--json]` | Di mana migrasi berhenti: tahap, langkah berikutnya, unit yang belum selesai (hanya membaca; jalankan pertama kali di sesi baru) |
| `ruby-anything analyze <repo>` | Rencana: route, template, fungsi dalam wave, dependency, keputusan |
| `ruby-anything bridge <repo> <unit>` | Kerangka Ruby untuk satu fungsi di `app/services` |
| `ruby-anything record <repo> <unit>` | Merekam fungsi asli pada edge case, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` |
| `ruby-anything diff <repo> <unit>` | Memutar ulang case terhadap port Ruby (harus N/N) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Selesai berarti gate lolos |
| `ruby-anything rules <repo> [--add "<rule>"]` | Perilaku yang Anda koreksi, dipatuhi oleh setiap bagian berikutnya |
| `ruby-anything drift <repo>` | Apakah aplikasi asli sudah berubah sejak direkam? |
| `ruby-anything app record <repo> --http -- <start command>` | Merekam seluruh aplikasi asli lewat HTTP (`--effect-env`, `--db-dump` untuk side effect) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Merekam tool CLI |
| `ruby-anything app front-door <repo>` | Aplikasi Rails yang mem-proxy route yang belum di-port |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Menyerahkan sebuah route ke Rails (`--command <name>` untuk CLI) |
| `ruby-anything app replay <repo>` | Memutar ulang setiap case HTTP lewat Rails (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback rate, route yang sudah di-wire, unit yang selesai |
| `ruby-anything app lift <repo>` | Menghapus proxy setelah tidak ada lagi yang jatuh kembali ke aslinya |
| `ruby-anything setup \| doctor \| mcp` | Instal untuk agent, periksa runtime, MCP server |

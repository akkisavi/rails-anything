---
title: "CLI"
description: "Tüm rails-anything komutları."
---

# CLI

| Komut | Ne yapar |
|---|---|
| `rails-anything go [-- <start command>]` | Migration'ı bir sonraki aşamasına taşır ve `rails/port/TASK.md` dosyasını yazar |
| `rails-anything status [<repo>] [--json]` | Geçişin nerede kaldığı: aşama, sonraki adım, açık birimler (yalnızca okur; yeni bir oturumda önce bunu çalıştırın) |
| `rails-anything analyze <repo>` | Plan: route'lar, template'ler, dalgalar halinde fonksiyonlar, bağımlılıklar, kararlar |
| `rails-anything bridge <repo> <unit>` | `app/services` içinde tek bir fonksiyon için Ruby iskeleti |
| `rails-anything record <repo> <unit>` | Orijinal fonksiyonu edge case'ler, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` ile kaydeder |
| `rails-anything diff <repo> <unit>` | Vakaları Ruby port'una karşı yeniden oynatır (N/N olmalı) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | Bitti demek, gate'in geçmesi demektir |
| `rails-anything rules <repo> [--add "<rule>"]` | Düzelttiğin davranış, sonraki her parça tarafından korunur |
| `rails-anything drift <repo>` | Orijinal, kaydedildiğinden beri değişti mi? |
| `rails-anything app record <repo> --http -- <start command>` | Orijinalin tamamını HTTP üzerinden kaydeder (yan etkiler için `--effect-env`, `--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Bir CLI aracını kaydeder |
| `rails-anything app front-door <repo>` | Henüz port edilmemiş route'ları proxy'leyen Rails uygulaması |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | Bir route'u Rails'e devreder (CLI için `--command <name>`) |
| `rails-anything app replay <repo>` | Her HTTP vakasını Rails üzerinden yeniden oynatır (`--original`, `--case`) |
| `rails-anything app status <repo>` | Fallback oranı, wire edilen route'lar, biten birimler |
| `rails-anything app lift <repo>` | Hiçbir şey fallback yapmadığında proxy'yi kaldırır |
| `rails-anything setup \| doctor \| mcp` | Agent'lar için kurulum, runtime kontrolü, MCP sunucusu |

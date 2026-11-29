---
title: "CLI"
description: "Tüm ruby-anything komutları."
---

# CLI

| Komut | Ne yapar |
|---|---|
| `ruby-anything go [-- <start command>]` | Migration'ı bir sonraki aşamasına taşır ve `rails/port/TASK.md` dosyasını yazar |
| `ruby-anything status [<repo>] [--json]` | Geçişin nerede kaldığı: aşama, sonraki adım, açık birimler (yalnızca okur; yeni bir oturumda önce bunu çalıştırın) |
| `ruby-anything analyze <repo>` | Plan: route'lar, template'ler, dalgalar halinde fonksiyonlar, bağımlılıklar, kararlar |
| `ruby-anything bridge <repo> <unit>` | `app/services` içinde tek bir fonksiyon için Ruby iskeleti |
| `ruby-anything record <repo> <unit>` | Orijinal fonksiyonu edge case'ler, `--inputs`, `--from-tests -- <test cmd>`, `--pin-clock` ile kaydeder |
| `ruby-anything diff <repo> <unit>` | Vakaları Ruby port'una karşı yeniden oynatır (N/N olmalı) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | Bitti demek, gate'in geçmesi demektir |
| `ruby-anything rules <repo> [--add "<rule>"]` | Düzelttiğin davranış, sonraki her parça tarafından korunur |
| `ruby-anything drift <repo>` | Orijinal, kaydedildiğinden beri değişti mi? |
| `ruby-anything app record <repo> --http -- <start command>` | Orijinalin tamamını HTTP üzerinden kaydeder (yan etkiler için `--effect-env`, `--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | Bir CLI aracını kaydeder |
| `ruby-anything app front-door <repo>` | Henüz port edilmemiş route'ları proxy'leyen Rails uygulaması |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | Bir route'u Rails'e devreder (CLI için `--command <name>`) |
| `ruby-anything app replay <repo>` | Her HTTP vakasını Rails üzerinden yeniden oynatır (`--original`, `--case`) |
| `ruby-anything app status <repo>` | Fallback oranı, wire edilen route'lar, biten birimler |
| `ruby-anything app lift <repo>` | Hiçbir şey fallback yapmadığında proxy'yi kaldırır |
| `ruby-anything setup \| doctor \| mcp` | Agent'lar için kurulum, runtime kontrolü, MCP sunucusu |

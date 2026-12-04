---
title: "Bütün bir uygulamayı port et"
description: "Orijinal uygulamadan, her adımda çalışan bağımsız bir Rails 8 uygulamasına."
---

# Bütün bir uygulamayı port et

Hedef: orijinalin yaptığını yapan, orijinali yalnızca referans olarak tutan bağımsız bir Rails 8
uygulaması (Hotwire, Tailwind, daisyUI). Uygulama her adımda çalışır durumda kalır:

1. **Sorgula**: port'un bağlı olduğu her karar seninle netleştirilir ve
   `rails/port/DECISIONS.md` içine ADR olarak yazılır.
2. Tüm uygulamayı HTTP veya CLI üzerinden **kaydet**: [Record ve replay](/tr/docs/whole-apps/record-replay).
3. **Front door**: giriş noktası Rails'e geçer ve henüz port edilmemiş olanı proxy'ler:
   [Front door ve wire](/tr/docs/whole-apps/front-door).
4. En alt dalgadan başlayarak **route route port et**, her birinden sonra replay çalıştır.
5. Hiçbir şey fallback yapmadığında **lift**: [Lift ve geçiş](/tr/docs/whole-apps/lift).

## Kararlar

- **Yapı ve kapsam**: hangi giriş noktaları, her özellik mi yoksa ölü olanları atmak mı, admin
  alanları, API'ler.
- **Frontend**: her sayfayı ERB + Turbo + Stimulus + daisyUI olarak yeniden oluşturmak
  (varsayılan); hangi tema.
- **Eşdeğerlik çıtası**: JSON birebir (varsayılan); HTML görünen metne göre (varsayılan), yalnızca
  status ya da birebir.
- **Veri**: önce aynı veritabanı ve tablolar mı, yoksa veri migration'ıyla yeni bir şema mı.
- **Auth ve session'lar**: parola hash formatı, çalışmaya devam etmesi gereken cookie'ler ve API
  token'ları.
- **Uyumluluk**: URL'ler, JSON alan adları, status kodları, env değişkenleri, yüklemeler,
  webhook'lar, e-postalar.
- **Arka plan işleri ve realtime**: Solid Queue üzerinde Active Job; Action Cable / Turbo Streams.
- **Checkpoint'ler ve geçiş**: onayın için ne zaman durulacağı ve deploy hedefi.

## Harita

Bütün bir uygulamanın port'u tek bir oturumdan uzun sürer; bu yüzden `rails/port/MAP.md` işi
oturumlar arasında taşır: hedef, ADR'lerin bir dizini, durumuyla (`open`, `claimed`, `done`)
birlikte her route ve birim, açık sorular ve kapsam dışında kalanlar.
`rails-anything app status <repo> --write`, ölçülenlerden `rails/port/PORT_MAP.md` dosyasını
üretir.

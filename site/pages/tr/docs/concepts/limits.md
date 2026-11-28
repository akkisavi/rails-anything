---
title: "Neleri yakalayamaz"
description: "Gate'ten geçmek neyi kanıtlar, neyi kanıtlamaz."
---

# Neleri yakalayamaz

Geçmek, Rails port'unun kaydedilmiş her vakayla eşleştiği anlamına gelir; fazlası değil.

- **Kaydedilmemiş davranış** kontrol edilmez. Her sayfa, form, hata yolu ve giriş yapılmış durum
  için vaka ekle; `gate`, hiçbir vakanın ulaşmadığı `raise`/`throw` satırlarını belirtir.
- **Rastgelelik** diller arasında eşleşemez. Rastgele değeri bir argüman yap.
- **Zaman** yalnızca `--pin-clock` ile eşleşir.
- **Platform farkları** (errno kodları, path kuralları), orijinal ve port farklı işletim
  sistemlerinde çalıştığında gerçek farklar olarak ortaya çıkabilir.
- **Float toplama**: CPython 3.12+ compensated summation kullanır; Ruby'nin `Array#sum` metodu
  bunu bit bit aynı şekilde üretmez.
- **HTML** varsayılan olarak görünen metne göre karşılaştırılır: markup değişiklikleri serbesttir,
  metin değişiklikleri değildir.

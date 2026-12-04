---
title: "Rails Anything nedir"
description: "Bir uygulamayı her adımda orijinaliyle karşılaştırarak, parça parça Ruby on Rails'e taşı."
---

# Rails Anything nedir

Rails Anything; TypeScript, JavaScript, Python, Go, Java/Spring Boot, Kotlin, C#, PHP, Rust ya da
Swift ile yazılmış bir uygulamayı Hotwire (Turbo + Stimulus), Tailwind CSS ve daisyUI ile
**Ruby on Rails 8**'e taşır. Bunu her seferinde bir parça olacak şekilde yapar ve her parçanın
orijinal gibi davrandığını kanıtlar.

Ruby kodunu kodlama agent'ın yazar. Rails Anything ona referans alacağı gerçeği verir: spec,
orijinalin **kaydedilmiş davranışıdır**; testleri ya da birinin koddan anladığı şey değil.

## Ne yapar, ne yapmaz

Rails Anything kodu çevirmez. Bir agent'ın tahmin edemeyeceği şeyleri sağlar:

- **bir plan**: `analyze`; dilleri, framework'leri, route'ları, template'leri ve fonksiyonları
  dalgalar halinde, her bağımlılığı Rails karşılığıyla birlikte ve seninle netleştirilecek
  kararları listeler;
- **bir kayıt**: `record`, orijinalin fonksiyonlarını üretilen ve verilen girdilerle çalıştırır;
  `app record` ise her HTTP isteğinin (ya da CLI çağrısının) verdiği yanıtı, yan etkileriyle
  birlikte kaydeder;
- **çalışan bir uygulama**: front door, Rails'i orijinalin önüne koyar ve Rails'in henüz
  sahiplenmediği her route'u proxy'ler; böylece uygulama baştan sona çalışmaya devam eder;
- **bir karar**: `diff` ve `app replay`, Rails port'unu kayıtla karşılaştırır ve bir parça ancak
  `gate` geçtiğinde biter.

## Neye "bitti" denir

Testlerin değil, davranış. Bir parça `gate` geçtiğinde biter: kaydedilen her vaka eşleşir ve
düzenlenmiş kayıtlar, stub'lar, port'a yapıştırılmış kayıtlı yanıtlar, kaydedilmemiş hata
yolları, öncekinden az test, rubocop ve brakeman kontrollerinin hepsi geçer. Kendi
`bin/rails test` komutun da çalışır.

## Neler nerede durur

Yazdığı her şey `<repo>/rails/` altında durur: Rails uygulaması ve plan, kararlar, sözlük,
kurallar, kaydedilen vakalar ve port haritasını içeren `rails/port/`. Orijinal asla değiştirilmez.

## Sonraki adımlar

- [Hızlı başlangıç](/tr/docs/introduction/quick-start)
- [Döngü](/tr/docs/concepts/the-loop)
- [Bütün bir uygulamayı port et](/tr/docs/whole-apps/overview)

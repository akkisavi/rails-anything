---
title: "SSS"
description: "Rails Anything hakkında sık sorulan sorular."
---

# SSS

## Kodumu çeviriyor mu?

Hayır. Ruby kodunu kodlama agent'ın yazar. Rails Anything orijinalin davranışını kaydeder,
uygulamayı bir Rails front door'unun arkasında çalışır halde tutar ve her parçanın ne zaman
eşleştiğini söyler.

## Orijinali değiştiriyor mu?

Hayır. Yazdığı her şey `<repo>/rails/` altında durur. `--from-tests`, testlerin çalışırken bir
kaynak dosyayı enstrümante eder ve sonrasında onu byte byte geri yükler.

## Uygulamamda çalıştırmak güvenli mi?

Kayıt, orijinalin gerçek kodunu çalıştırır. Bir kopya üzerinde, test veritabanıyla çalış
(`--db-reset`). Asla production verisine yönlendirme.

## Neden Rails, Hotwire ve daisyUI?

Varsayılan hedef stack bunlardır: Turbo ve Stimulus ile sunucuda render edilen, Tailwind ve
daisyUI ile stillendirilmiş HTML. ADR'lerin farklı bir seçim yapabilir.

## Fikir nereden çıktı?

Rails Anything, Erkam Yaman'ın uygulamaları aynı yöntemle Rust'a taşıyan
[rust-anything](https://github.com/erkamyaman/rust-anything) projesinden ilham alır. Kodunu
Rust'a taşıyorsan onu kullan.

---
title: "Döngü"
description: "Bir migration nasıl ilerler: plan, kayıt, front door, port, diff, gate, lift."
---

# Döngü

Orijinal, doğruluğun tek kaynağı olarak kalır. Bir migration her parça için aynı adımlardan
geçer ve `rails-anything go` sana (ya da agent'ına) sıradakinin hangisi olduğunu söyler.

1. **Plan**: `analyze`, dalgaları ve kararları içeren `rails/port/PLAN.md` dosyasını yazar.
   Kararları sen netleştirirsin; bunlar ADR olarak `rails/port/DECISIONS.md` içine yazılır.
2. **Kayıt**: `app record` tüm uygulamanın verdiği yanıtları yakalar; `record` ise tek tek
   fonksiyonların ne döndürdüğünü, ne fırlattığını ve ne yazdırdığını yakalar.
3. **Front door**: `app front-door`, Rails'i orijinalin önüne koyar. Rails'in henüz sahiplenmediği
   her route orijinale proxy'lenir; böylece uygulama çalışmaya devam eder.
4. **Port**: agent'ın her seferinde bir route'u ya da birimi port eder: `bridge` Ruby iskeletini
   oluşturur, Ruby kodunu agent yazar.
5. **Doğrulama**: `diff` (birimler) ve `app replay` (route'lar), port'u kayıtla karşılaştırır.
6. **Gate**: bir parça `gate` geçtiğinde biter.
7. **Lift**: orijinale hiçbir şey fallback yapmadığında `app lift` proxy'yi kaldırır.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Her çalıştırma bir sonraki aşamaya geçer ve sıradaki görevi `rails/port/TASK.md` içine yazar. İlk
çalıştırma analiz yapar ve kararların için durur; `go`, `DECISIONS.md` en az bir ADR içerene kadar
bekler.

## Dalgalar

`analyze` işi en alttan başlayarak dalgalar halinde sıralar; böylece bir route'un model'leri ve
service'leri, controller'ından önce Ruby'ye geçer:

| Dalga | Neler taşınır |
|---|---|
| 1 | Model'ler |
| 2 | İş mantığı |
| 3 | Route'lar ve controller'lar |
| 4 | View'lar |
| 5 | Job'lar ve mailer'lar |
| 6 | Lift |

Aynı dalgadaki birimler birbirine bağımlı değildir; bu yüzden bir dalga paralel olarak port
edilebilir.

---
title: "Rails Anything nədir"
description: "Tətbiqi Ruby on Rails-ə hissə-hissə köçürün, hər addımda orijinalla yoxlanılaraq."
---

# Rails Anything nədir

Rails Anything TypeScript, JavaScript, Python, Go, Java/Spring Boot, Kotlin, C#, PHP, Rust və ya
Swift ilə yazılmış tətbiqi Hotwire (Turbo + Stimulus), Tailwind CSS və daisyUI ilə
**Ruby on Rails 8**-ə köçürür. Bunu hissə-hissə edir və hər hissənin orijinal kimi davrandığını
sübut edir.

Ruby kodunu kodlaşdırma agentiniz yazır. Rails Anything ona etibarlı istinad verir: spesifikasiya
orijinalın **qeydə alınmış davranışıdır**, onun testləri və ya kiminsə kodu necə başa düşməsi
deyil.

## Nə edir və nə etmir

Rails Anything kodu tərcümə etmir. O, agentin təxmin edə bilmədiyi şeyləri təmin edir:

- **plan**: `analyze` dilləri, framework-ləri, route-ları, şablonları və funksiyaları dalğalar
  üzrə, hər asılılığı Rails ekvivalenti ilə birlikdə və sizinlə həll ediləcək qərarları
  siyahıya alır;
- **qeyd**: `record` orijinalın funksiyalarını yaradılmış və verilmiş girişlərlə işə salır,
  `app record` isə hər HTTP sorğusunun (və ya CLI çağırışının) cavabını yan təsirlərlə birlikdə
  saxlayır;
- **işləyən tətbiq**: front door Rails-i orijinalın önünə qoyur və Rails-in hələ sahib olmadığı
  hər route-u proxy edir, beləliklə tətbiq bütün müddət ərzində işləməyə davam edir;
- **hökm**: `diff` və `app replay` Rails portunu qeydlə müqayisə edir və hissə yalnız `gate`
  keçdikdə hazır sayılır.

## Nə hazır sayılır

Davranış, sizin testləriniz deyil. Hissə `gate` keçdikdə hazırdır: qeydə alınmış bütün hallar
uyğundur, həmçinin redaktə edilmiş qeydlər, stub-lar, porta yapışdırılmış qeydə alınmış cavablar,
qeydə alınmamış xəta yolları, əvvəlkindən az testlər üzrə yoxlamalar, rubocop və brakeman keçir.
Sizin öz `bin/rails test` əmriniz də işə salınır.

## Nə harada saxlanılır

Yazdığı hər şey `<repo>/rails/` daxilindədir: Rails tətbiqi və plan, qərarlar, terminlər lüğəti,
qaydalar, qeydə alınmış hallar və port xəritəsi olan `rails/port/`. Orijinal heç vaxt dəyişdirilmir.

## Növbəti

- [Sürətli başlanğıc](/az/docs/introduction/quick-start)
- [Dövr](/az/docs/concepts/the-loop)
- [Bütöv tətbiqi portlayın](/az/docs/whole-apps/overview)

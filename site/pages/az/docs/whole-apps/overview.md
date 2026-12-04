---
title: "Bütün tətbiqi köçürün"
description: "Orijinal tətbiqdən hər addımda işlək olan müstəqil Rails 8 tətbiqinə keçin."
---

# Bütün tətbiqi köçürün

Məqsəd orijinalın etdiklərini edən müstəqil Rails 8 tətbiqidir (Hotwire, Tailwind, daisyUI); orijinal yalnız istinad üçün saxlanılır. Tətbiq hər addımda işlək qalır:

1. **Müzakirə**: köçürmənin asılı olduğu hər qərar sizinlə razılaşdırılır və `rails/port/DECISIONS.md` faylında ADR kimi yazılır.
2. Bütün tətbiqi HTTP və ya CLI üzərindən **qeydə alın**: [Qeyd və təkrar icra](/az/docs/whole-apps/record-replay).
3. **Front door**: giriş nöqtəsi Rails-ə məxsusdur və hələ köçürülməyən hissələri orijinala yönləndirir: [Front door və wire](/az/docs/whole-apps/front-door).
4. Ən aşağı dalğadan başlayaraq **marşrutları bir-bir köçürün**, hər birindən sonra təkrar icra edin.
5. Heç nə orijinala yönləndirilmədikdə **lift** edin: [Lift və keçid](/az/docs/whole-apps/lift).

## Qərarlar

- **Quruluş və əhatə**: hansı giriş nöqtələri, bütün funksiyalar və ya işlənməyənlərin çıxarılması, idarəetmə sahələri, API-lər.
- **Frontend**: bütün səhifələri ERB + Turbo + Stimulus + daisyUI ilə yenidən qurmaq (standart); mövzu seçimi.
- **Ekvivalentlik həddi**: JSON tam uyğunluğu (standart); HTML görünən mətnə görə (standart), yalnız statusa görə və ya tam müqayisə.
- **Məlumat**: əvvəlcə eyni verilənlər bazası və cədvəllər, yaxud məlumat köçürməsi ilə yeni sxem.
- **Autentifikasiya və sessiyalar**: işləməyə davam etməli parol heş formatı, cookie-lər və API tokenləri.
- **Uyğunluq**: URL-lər, JSON sahə adları, status kodları, mühit dəyişənləri, yükləmələr, webhook-lar, e-poçtlar.
- **Arxa plan işi və real vaxt**: Solid Queue üzərində Active Job; Action Cable / Turbo Streams.
- **Yoxlama nöqtələri və keçid**: təsdiqiniz üçün nə vaxt dayanmaq və deploy hədəfi.

## Xəritə

Bütün tətbiqin köçürülməsi bir sessiyadan uzun çəkir, buna görə `rails/port/MAP.md` məlumatı sessiyalar arasında saxlayır: məqsəd, ADR indeksi, vəziyyəti (`open`, `claimed`, `done`) ilə hər marşrut və unit, açıq suallar və əhatədən kənar olanlar. `rails-anything app status <repo> --write` ölçülən məlumatlardan `rails/port/PORT_MAP.md` yaradır.

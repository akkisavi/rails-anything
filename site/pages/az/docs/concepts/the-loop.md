---
title: "Dövr"
description: "Miqrasiya necə irəliləyir: plan, record, front door, port, diff, gate, lift."
---

# Dövr

Həqiqət mənbəyi orijinal olaraq qalır. Miqrasiya hər hissə üçün eyni addımlardan keçir və
`rails-anything go` sizə (və ya agentinizə) növbəti addımın hansı olduğunu deyir.

1. **Plan**: `analyze` dalğalar və qərarlarla birlikdə `rails/port/PLAN.md` faylını yazır.
   Qərarları siz verirsiniz; onlar ADR kimi `rails/port/DECISIONS.md` faylına yazılır.
2. **Record**: `app record` bütöv tətbiqin cavablarını tutur; `record` ayrı-ayrı funksiyaların
   nə qaytardığını, hansı xətanı atdığını və nə çap etdiyini tutur.
3. **Front door**: `app front-door` Rails-i orijinalın önünə qoyur. Rails-in hələ sahib olmadığı
   hər route orijinala proxy edilir, beləliklə tətbiq işləməyə davam edir.
4. **Port**: agentiniz eyni anda bir route və ya bir unit portlayır: `bridge` Ruby skeletini
   yaradır, Ruby kodunu agent yazır.
5. **Yoxlama**: `diff` (unit-lər) və `app replay` (route-lar) portu qeydlə müqayisə edir.
6. **Gate**: hissə `gate` keçdikdə hazırdır.
7. **Lift**: orijinala heç nə fallback etmədikdə, `app lift` proxy-ni silir.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Hər işə salma növbəti mərhələyə keçir və növbəti tapşırığı `rails/port/TASK.md` faylına yazır.
İlk işə salma analiz edir və qərarlarınızı gözləmək üçün dayanır; `go` `DECISIONS.md` faylında
ən azı bir ADR olana qədər gözləyir.

## Dalğalar

`analyze` işi dalğalar üzrə, ən aşağıdan başlayaraq sıralayır, beləliklə route-un modelləri və
servisləri onun controller-indən əvvəl Ruby-də olur:

| Dalğa | Nə keçir |
|---|---|
| 1 | Modellər |
| 2 | Biznes məntiqi |
| 3 | Route-lar və controller-lər |
| 4 | View-lar |
| 5 | Job-lar və mailer-lər |
| 6 | Lift |

Bir dalğadakı unit-lər bir-birindən asılı deyil, ona görə dalğanı paralel portlamaq olar.

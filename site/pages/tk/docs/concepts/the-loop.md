---
title: "Sikl"
description: "Migrasiýa nähili ilerleýär: meýilnama, ýazgy, front door, port, diff, gate, lift."
---

# Sikl

Asyl programma ygtybarly çeşme bolup galýar. Migrasiýa her bölek üçin şol bir ädimlerden geçýär we `rails-anything go` size (ýa-da agentiňize) indiki ädimi aýdýar.

1. **Meýilnama**: `analyze` tolkunlary we kararlary öz içine alýan `rails/port/PLAN.md` ýazýar. Siz kararlary çözýärsiňiz; olar `rails/port/DECISIONS.md` içinde ADR hökmünde ýazylýar.
2. **Ýazga almak**: `app record` tutuş programmanyň jogaplaryny, `record` bolsa aýratyn funksiýalaryň gaýtarýan bahalaryny, ýalňyşlyklaryny we çap eden zatlaryny ýazýar.
3. **Front door**: `app front-door` Rails-i asyl programmanyň öňünde ýerleşdirýär. Rails-iň heniz eýeçilik etmeýän her route-y asyl programma proksilenýär, şonuň üçin programma işlemegini dowam etdirýär.
4. **Port**: agentiňiz bir gezekde bir route ýa-da unit geçirýär: `bridge` Ruby skeletini döredýär, agent Ruby koduny ýazýar.
5. **Barlag**: `diff` (unit'ler) we `app replay` (route'lar) porty ýazgy bilen deňeşdirýär.
6. **Gate**: bölek `gate` geçende tamamlanýar.
7. **Lift**: hiç zat asyl programma gaýdyp gelmese, `app lift` proksini aýyrýar.

## `go`

```sh
rails-anything go [-- <command that starts the app>]
```

Her işlediliş indiki tapgyra geçýär we indiki işi `rails/port/TASK.md` içine ýazýar. Ilkinji işlediliş derňeýär we kararlaryňyz üçin saklanýar; `go` `DECISIONS.md` içinde azyndan bir ADR bolýança garaşýar.

## Tolkunlar

`analyze` route-yň controllerinden öň onuň modelleri we servisleri Ruby-da bolsun diýip, işi iň pesinden başlap tolkunlara düzýär:

| Tolkun | Näme geçirilýär |
|---|---|
| 1 | Modeller |
| 2 | Biznes mantygy |
| 3 | Route'lar we controller'ler |
| 4 | View'lar |
| 5 | Job'lar we mailer'ler |
| 6 | Lift |

Bir tolkundaky unit'ler biri-birine bagly däl, şonuň üçin tolkuny parallel geçirip bolýar.

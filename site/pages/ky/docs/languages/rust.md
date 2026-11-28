---
title: "Rustтан Rubyге"
description: "Rust конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# Rustтан Rubyге

Жазгыч: көп тилдүү Rust адаптери (rustc жана түзүлгөн драйвер). Ачык функцияларды жазууга болот.
Axum жана Actix маршруттарын `analyze` табат.

## Конструкциялар

- **`Result<T, E>`**: `Err(e)` ката чыгарууга туура келет. Ката enum'унун варианттарын Ruby ката класстарына
  (`class ParseError < StandardError`) же жараксыз киргизүү үчүн `ArgumentError` түрүнө айландырыңыз. `None` үстүндөгү `panic!`/`unwrap` -> жазылган учур көрсөткөндө гана ката чыгарыңыз.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (false маани болгондо nil'ди ачык текшериңиз);
  `map`/`and_then` -> `&.then`.
- **Struct жана impl** -> `Data.define` же класстар; trait -> модулдар (duck typing); маалыматтуу enum
  -> ар бир вариант үчүн `Data.define` + `case ... in`.
- **Итераторлор**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`;
  `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` менен `Json(x)` -> `render json: x, status:
  :created`; extractor'лор (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` JSON ачкычтарын аныктайт.

## Тузактар

- **Бүтүн сан типтери** release build'де оролот (`wrapping_*` ачык), debug режиминде panic берет:
  жазуудан кайсынысы болгону көрүнөт. Ruby эч качан ашып кетпейт. `/` нөлдү көздөй кесет (Ruby төмөнгө тегеректейт);
  `%` бөлүнүүчүнүн белгисин алат (`remainder`); оң бөлүүчү үчүн `rem_euclid` -> `%`.
- **Тегеректөө**: `f64::round` Ruby сыяктуу жарымды нөлдөн алыстатып тегеректейт; `round_ties_even` ->
  `round(half: :even)`. `format!("{:.2}", x)` бинардык мааниде жарымды жуп санга тегеректейт.
- **Саптар**: `len()` байттарды (`bytesize`); `chars().count()` код чекиттерин (`length`) санайт.
  Байт жылышы менен кесүү символдун чек арасында panic берет.
- **HashMap** итерациясынын ирети кокус: натыйжа андан келсе иреттеңиз; `BTreeMap` иреттелген.
- **Float форматы**: `1.0_f64.to_string() == "1"`; Ruby `1.0.to_s == "1.0"`.

---
title: "Rust-тан Ruby-ге"
description: "Rust конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# Rust-тан Ruby-ге

Recorder: көптілді Rust адаптері (rustc + жасалған driver). Public функцияларды жазуға болады. `analyze` Axum және Actix маршруттарын табады.

## Конструкциялар

- **`Result<T, E>`**: `Err(e)` — қате тастау. Қате enum нұсқаларын Ruby қате кластарына (`class ParseError < StandardError`) немесе жарамсыз кіріс үшін `ArgumentError`-ға сәйкестендіріңіз. `None` үстіндегі `panic!`/`unwrap` -> тек жазылған жағдай көрсеткен жерде қате тастаңыз.
- **`Option<T>`** -> `nil`; `unwrap_or(d)` -> `|| d` (false мән болғанда nil-ді анық тексеру); `map`/`and_then` -> `&.then`.
- **Struct + impl** -> `Data.define` немесе кластар; trait -> модульдер (duck typing); деректері бар enum -> әр нұсқаға `Data.define` + `case ... in`.
- **Итераторлар**: `iter().filter().map().collect::<Vec<_>>()` -> `select.map`; `fold` -> `reduce`; `zip`, `enumerate` -> `zip`, `each_with_index`; `chunks(n)` -> `each_slice(n)`.
- **Axum/Actix**: `(StatusCode::CREATED, Json(x))` бар `Json(x)` -> `render json: x, status: :created`; extractor-лар (`Path`, `Query`, `Json`) -> `params`.
- **serde**: `#[serde(rename_all = "camelCase")]`, `skip_serializing_if` JSON кілттерін анықтайды.

## Назар аударатын тұстар

- **Бүтін сан түрлері** release build-де толып кеткенде айналып өтеді (`wrapping_*` мұны нақты көрсетеді), debug-та panic жасайды: жазба қайсысын көрсетеді. Ruby-де толып кету жоқ. `/` нөлге қарай қысқартады (Ruby төмен дөңгелектейді); `%` бөлінгіштің таңбасын алады (`remainder`); оң бөлгіштер үшін `rem_euclid` -> `%`.
- **Дөңгелектеу**: `f64::round` Ruby сияқты жарты мәндерді нөлден алысқа дөңгелектейді; `round_ties_even` -> `round(half: :even)`. `format!("{:.2}", x)` екілік мәндегі жартыны жұпқа дөңгелектейді.
- **Жолдар**: `len()` байттарды (`bytesize`); `chars().count()` код нүктелерін (`length`) санайды. Байт ығысуымен таңба шекарасын бөлу panic тудырады.
- **HashMap** итерациясының реті кездейсоқ: шығыс содан келсе сұрыптаңыз; `BTreeMap` сұрыпталған.
- **Float пішімі**: `1.0_f64.to_string() == "1"`; Ruby-де `1.0.to_s == "1.0"`.

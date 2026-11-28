---
title: "PHP жана Laravel'ден Rubyге"
description: "PHP жана Laravel конструкциялары Ruby жана Railsке кантип туура келери жана жазылган учурларда айырма жараткан тузактар."
---

# PHP жана Laravel'ден Rubyге

Жазгыч: көп тилдүү PHP адаптери (функциялар жана статикалык методдор түзүлгөн драйвер аркылуу чакырылат).
Laravel маршруттарын (`Route::get`) `analyze` табат.

## Laravel'ден Railsке (экөө окшош)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (`/api` префиксин сактаңыз) |
| Controller + `Request $request` | controller action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + жазылган body менен `rescue_from` |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB layout'тар (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent модели, байланыштар, scope, cast | ActiveRecord модели, association, scope, `attribute`/serializer |
| Migration'дар | Rails migration'дары, бирок алгач бар таблицаларды сактаңыз (ADR) |
| Form Request / `$request->validate([...])` | модель валидациясы же форма объектиси |
| Middleware | `before_action` / Rack middleware |
| Queue / Job | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze аутентификациясы | Rails аутентификация генератору; bcrypt хештери өтөт (`$2y$` -> `$2a$`) |

## Конструкциялар

- **Каталар**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; тиркеменин өз каталары аттарын сактайт.
- **Массивдер иреттелген map**: ачкычтары `0..n-1` болгон PHP массиви JSON тизмеси; боштуктар болсо
  (`unset` же `array_filter` кийин) JSON объектиси болот. Жазууда тизме көрүнгөн жерде `array_values`
  семантикасын (`values`) колдонуңуз.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` төмөнкүлөр үчүн true:
  `0`, `"0"`, `""`, `[]`, `null`.
- **Саптар**: `strlen` байттарды (`bytesize`); `mb_strlen` символдорду (`length`) санайт.
  `.` менен бириктирүү -> интерполяция.

## Тузактар

- **Бош салыштыруу** (`==`, strict жок `in_array`): `"1" == 1`, `"abc" == 0` (PHP 7). Жазылган учур ага таянса,
  типти өзгөртүүнү ачык көчүрүңүз.
- **Тегеректөө**: `round(2.5) == 3` жана `round(-2.5) == -3` (жарымы нөлдөн алыс), Ruby `round` сыяктуу.
  `intdiv` нөлгө карай кесет; `%` бөлүнүүчүнүн белгисин алат (`remainder`); `/` так бөлүнсө бүтүн сан
  (`4 / 2 === 2`), антпесе float кайтарат.
- **Бүтүн сан ашып кетиши** билдирүүсүз float'ка айланат.
- `json_encode` демейки боюнча `/` белгисин `\/`, unicode'ду `\uXXXX` кылып escape кылат: body тексти башка, бирок
  талданган JSON бирдей (replay талданган JSON'ду салыштырат).
- `sort`, `usort` PHP 8ге чейин туруктуу эмес.

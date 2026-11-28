---
title: "PHP және Laravel-ден Ruby-ге"
description: "PHP және Laravel конструкцияларының Ruby және Rails-ке сәйкестігі және жазылған жағдайларда айырмашылық тудыратын тұстар."
---

# PHP және Laravel-ден Ruby-ге

Recorder: көптілді PHP адаптері (функциялар мен статикалық әдістер жасалған driver арқылы шақырылады). `analyze` Laravel маршруттарын (`Route::get`) табады.

## Laravel-ден Rails-ке (жақын туыстар)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (`/api` префиксін сақтаңыз) |
| Controller + `Request $request` | controller action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + жазылған body бар `rescue_from` |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB layout (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Eloquent model, relations, scopes, casts | ActiveRecord model, associations, scopes, `attribute`/serializer |
| Миграциялар | Rails миграциялары, бірақ алдымен бар кестелерді сақтаңыз (ADR) |
| Form Requests / `$request->validate([...])` | модель тексерулері немесе form объектісі |
| Middleware | `before_action` / Rack middleware |
| Кезектер / job-тар | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Sanctum / Breeze аутентификациясы | Rails аутентификация генераторы; bcrypt хэштері көшеді (`$2y$` -> `$2a$`) |

## Конструкциялар

- **Қателер**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` -> `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; қолданбаның өз қателері атауларын сақтайды.
- **Массивтер — реттелген map**: `0..n-1` кілттері бар PHP массиві JSON тізімі; аралықтар болса (`unset` немесе `array_filter` кейін) JSON объектісіне айналады. Жазба тізімді көрсеткен жерде `array_values` семантикасын (`values`) қолданыңыз.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` `0`, `"0"`, `""`, `[]`, `null` үшін true болады.
- **Жолдар**: `strlen` байттарды (`bytesize`); `mb_strlen` таңбаларды (`length`) санайды. `.` біріктіру -> интерполяция.

## Назар аударатын тұстар

- **Қатаң емес салыстыру** (`==`, strict емес `in_array`): `"1" == 1`, `"abc" == 0` (PHP 7). Жазылған жағдай түрлендіруге тәуелді болса, оны анық көшіріңіз.
- **Дөңгелектеу**: `round(2.5) == 3` және `round(-2.5) == -3` (жарты мәндер нөлден алысқа), Ruby `round` сияқты. `intdiv` нөлге қарай қысқартады; `%` бөлінгіштің таңбасын алады (`remainder`); `/` нәтиже дәл болса int (`4 / 2 === 2`), әйтпесе float қайтарады.
- **Int толып кетуі** үнсіз float-қа айналады.
- `json_encode` әдепкіде `/` таңбасын `\/`, unicode-ты `\uXXXX` түрінде escape етеді: body мәтіні әртүрлі, бірақ талданған JSON тең (replay талданған JSON-ды салыстырады).
- `sort`, `usort` PHP 8-ге дейін тұрақты емес.

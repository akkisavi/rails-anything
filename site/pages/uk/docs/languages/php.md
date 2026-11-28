---
title: "З PHP і Laravel на Ruby"
description: "Як конструкції PHP і Laravel відображаються на Ruby і Rails, і пастки, через які записані кейси розходяться."
---

# З PHP і Laravel на Ruby

Рекордер: поліглотний адаптер PHP (функції й статичні методи викликаються через згенерований
драйвер). Маршрути Laravel (`Route::get`) знаходить `analyze`.

## З Laravel на Rails (вони близькі родичі)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (збережіть префікс `/api`) |
| Контролер + `Request $request` | дія контролера + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` із записаним тілом |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | ERB-лейаути (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Модель Eloquent, зв'язки, scopes, casts | Модель ActiveRecord, асоціації, scopes, `attribute`/серіалізатори |
| Міграції | Міграції Rails, але спершу збережіть наявні таблиці (ADR) |
| Form Requests / `$request->validate([...])` | валідації моделі або form object |
| Middleware | `before_action` / Rack middleware |
| Черги / Jobs | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Автентифікація Sanctum / Breeze | Генератор автентифікації Rails; хеші bcrypt переносяться (`$2y$` -> `$2a$`) |

## Конструкції

- **Помилки**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; власні винятки застосунку зберігають
  свої імена.
- **Масиви — це впорядковані мапи**: PHP-масив із ключами `0..n-1` — це JSON-список; із пропусками
  (після `unset` або `array_filter`) він стає JSON-об'єктом. Використовуйте семантику `array_values`
  (`values`) там, де запис показує список.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` істинне для
  `0`, `"0"`, `""`, `[]`, `null`.
- **Рядки**: `strlen` рахує байти (`bytesize`); `mb_strlen` рахує символи (`length`).
  Конкатенація через `.` -> інтерполяція.

## Пастки

- **Нестроге порівняння** (`==`, `in_array` без strict): `"1" == 1`, `"abc" == 0` (PHP 7). Портуйте
  приведення типів явно там, де від нього залежить записаний кейс.
- **Округлення**: `round(2.5) == 3` і `round(-2.5) == -3` (половина від нуля), як `round` у Ruby.
  `intdiv` відкидає дробову частину в бік нуля; `%` бере знак діленого (`remainder`); `/` повертає int,
  коли ділення точне (`4 / 2 === 2`), і float в інших випадках.
- **Переповнення int** мовчки перетворюється на float.
- `json_encode` за замовчуванням екранує `/` як `\/` і Unicode як `\uXXXX`: текст тіла відрізняється,
  але розібраний JSON рівний (відтворення порівнює розібраний JSON).
- `sort`, `usort` до PHP 8 не стабільні.

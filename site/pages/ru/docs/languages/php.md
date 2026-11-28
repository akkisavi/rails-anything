---
title: "С PHP и Laravel на Ruby"
description: "Как конструкции PHP и Laravel переносятся на Ruby и Rails, и ловушки, из-за которых записанные кейсы расходятся."
---

# С PHP и Laravel на Ruby

Рекордер: полиглотный адаптер PHP (функции и статические методы вызываются через сгенерированный
драйвер). Маршруты Laravel (`Route::get`) находит `analyze`.

## С Laravel на Rails (это близкие родственники)

| Laravel | Rails |
|---|---|
| `routes/web.php`, `routes/api.php` | `config/routes.rb` (сохраните префикс `/api`) |
| Контроллер + `Request $request` | действие контроллера + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + `rescue_from` с записанным телом |
| Blade (`@extends`, `@section`, `@foreach`, `{{ }}`) | Layouts ERB (`yield`/`content_for`), `each`, `<%= %>` (frontend.md) |
| Модель Eloquent, связи, scopes, casts | Модель ActiveRecord, ассоциации, scopes, `attribute`/сериализаторы |
| Миграции | Миграции Rails, но сначала сохраните существующие таблицы (ADR) |
| Form Requests / `$request->validate([...])` | валидации модели или form object |
| Middleware | `before_action` / Rack middleware |
| Очереди / Jobs | Active Job + Solid Queue |
| Mailables | Action Mailer |
| `config()` / `.env` | `config/*.yml`, credentials, `ENV` |
| Аутентификация Sanctum / Breeze | Генератор аутентификации Rails; хеши bcrypt переносятся (`$2y$` -> `$2a$`) |

## Конструкции

- **Ошибки**: `InvalidArgumentException` -> `ArgumentError`; `DivisionByZeroError` ->
  `ZeroDivisionError`; `RuntimeException` -> `RuntimeError`; собственные исключения приложения сохраняют
  свои имена.
- **Массивы — это упорядоченные map**: массив PHP с ключами `0..n-1` — это список в JSON; с пропусками
  (после `unset` или `array_filter`) он становится объектом JSON. Используйте семантику `array_values`
  (`values`) там, где запись показывает список.
- **null** -> `nil`; `isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`; `empty($x)` истинно для
  `0`, `"0"`, `""`, `[]`, `null`.
- **Строки**: `strlen` считает байты (`bytesize`); `mb_strlen` считает символы (`length`).
  Конкатенация через `.` -> интерполяция.

## Ловушки

- **Нестрогое сравнение** (`==`, `in_array` без strict): `"1" == 1`, `"abc" == 0` (PHP 7). Переносите
  приведение типов явно там, где от него зависит записанный кейс.
- **Округление**: `round(2.5) == 3` и `round(-2.5) == -3` (половина от нуля), как `round` в Ruby.
  `intdiv` отбрасывает дробную часть к нулю; `%` берёт знак делимого (`remainder`); `/` возвращает int, если
  деление точное (`4 / 2 === 2`), и float в остальных случаях.
- **Переполнение int** молча превращает число во float.
- `json_encode` по умолчанию экранирует `/` как `\/`, а Unicode как `\uXXXX`: текст тела отличается, но
  разобранный JSON совпадает (воспроизведение сравнивает разобранный JSON).
- `sort`, `usort` не являются стабильными до PHP 8.

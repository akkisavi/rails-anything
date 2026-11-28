---
title: "从 PHP 和 Laravel 到 Ruby"
description: "PHP 和 Laravel 的结构如何映射到 Ruby 和 Rails，以及导致录制用例出现差异的陷阱。"
---

# 从 PHP 和 Laravel 到 Ruby

录制器：多语言 PHP 适配器（通过生成的驱动程序调用函数和静态方法）。`analyze` 能识别 Laravel 路由（`Route::get`）。

## 从 Laravel 到 Rails（两者非常相似）

| Laravel | Rails |
|---|---|
| `routes/web.php`、`routes/api.php` | `config/routes.rb`（保留 `/api` 前缀） |
| 控制器 + `Request $request` | 控制器 action + `params` |
| `return response()->json($x, 201)` | `render json: x, status: :created` |
| `abort(404)` / `firstOrFail()` | `head :not_found` / `find_by!` + 返回录制响应体的 `rescue_from` |
| Blade（`@extends`、`@section`、`@foreach`、`{{ }}`） | ERB layout（`yield`/`content_for`）、`each`、`<%= %>`（frontend.md） |
| Eloquent 模型、关联、scope、cast | ActiveRecord 模型、关联、scope、`attribute`/序列化器 |
| 迁移 | Rails 迁移，但先沿用现有的表（ADR） |
| Form Request / `$request->validate([...])` | 模型校验或 form object |
| 中间件 | `before_action` / Rack 中间件 |
| 队列 / Job | Active Job + Solid Queue |
| Mailable | Action Mailer |
| `config()` / `.env` | `config/*.yml`、credentials、`ENV` |
| Sanctum / Breeze 认证 | Rails 认证生成器；bcrypt 哈希可以沿用（`$2y$` -> `$2a$`） |

## 语言结构

- **错误**：`InvalidArgumentException` -> `ArgumentError`；`DivisionByZeroError` -> `ZeroDivisionError`；`RuntimeException` -> `RuntimeError`；应用自己的异常保留原名。
- **数组是有序 map**：键为 `0..n-1` 的 PHP 数组会序列化为 JSON 列表；如果有空缺（`unset` 或 `array_filter` 之后），就会变成 JSON 对象。在录制结果显示为列表的地方，使用 `array_values` 的语义（`values`）。
- **null** -> `nil`；`isset($a['k'])` -> `a.key?("k") && !a["k"].nil?`；`empty($x)` 对 `0`、`"0"`、`""`、`[]`、`null` 都为 true。
- **字符串**：`strlen` 统计字节数（`bytesize`）；`mb_strlen` 统计字符数（`length`）。`.` 拼接 -> 字符串插值。

## 陷阱

- **松散比较**（`==`、不带 strict 的 `in_array`）：`"1" == 1`，`"abc" == 0`（PHP 7）。如果某个录制用例依赖这种类型转换，就显式地移植它。
- **舍入**：`round(2.5) == 3`，`round(-2.5) == -3`（.5 远离零舍入），与 Ruby 的 `round` 相同。`intdiv` 向零截断；`%` 的结果符号与被除数相同（`remainder`）；`/` 在能整除时返回 int（`4 / 2 === 2`），否则返回 float。
- **整数溢出**会悄悄变成 float。
- `json_encode` 默认把 `/` 转义为 `\/`，把 unicode 转义为 `\uXXXX`：响应体文本不同，但解析后的 JSON 相等（回放比较的是解析后的 JSON）。
- 在 PHP 8 之前，`sort`、`usort` 不是稳定排序。

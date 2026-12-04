---
title: "前门与接入"
description: "把 Rails 放在原应用前面，然后一次迁移一个路由。"
---

# 前门与接入

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` 会在 `rails/` 中创建 Rails 应用，添加 daisyUI，并安装一个小型 Rack 中间件，把所有 Rails 尚未接管的请求代理到原应用（`RAILS_ANYTHING_ORIGINAL_URL`）。

**回退率**（fallback rate）是仍由原应用响应的录制用例所占的比例。它只会下降。

## 接入一个路由

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

每个方法加路径接入一次（前缀用 `ANY /admin/*`）。每个已接入的路由都有一个开关：`RAILS_ANYTHING_UNIT_<NAME>=original` 会把它切回原应用。

对每个路由：先移植它调用的单元、对应同一张表的模型，再移植控制器 action，保持相同的路径、参数、状态码、重定向和 JSON 结构，最后移植视图。接入之后，`app replay` 必须再次达到 100%，并且回退率更低。

## CLI 工具

CLI 的前门是 `rails/bin/<name>`：用 `app wire <repo> <unit> --command <name>` 接入的命令在 Rails 中运行，其余所有调用都会执行原程序。

## 状态

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

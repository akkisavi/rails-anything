---
title: "Front door và wire"
description: "Đặt Rails phía trước bản gốc và chuyển từng route sang một."
---

# Front door và wire

```sh
rails-anything app front-door <repo>    # rails new + Tailwind + importmap + daisyUI + proxy
rails-anything app replay <repo>        # through Rails: must match 100% before any route moves
```

`front-door` tạo ứng dụng Rails trong `rails/`, thêm daisyUI, và cài một Rack middleware nhỏ
để proxy mọi request mà Rails chưa đảm nhận về bản gốc (`RAILS_ANYTHING_ORIGINAL_URL`).

**Tỷ lệ fallback** là phần trăm các case đã ghi mà bản gốc vẫn đang trả lời. Nó chỉ có thể
giảm xuống.

## Wire một route

```sh
rails-anything app wire <repo> <unit> --route "GET /products/:id"
```

Mỗi lệnh cho một method và path (`ANY /admin/*` cho một prefix). Mỗi route đã wire đều có một kill switch:
`RAILS_ANYTHING_UNIT_<NAME>=original` đưa nó về lại bản gốc.

Với mỗi route: port các unit mà nó gọi, model trên cùng bảng, controller action với
cùng path, params, status code, redirect và cấu trúc JSON, rồi đến view. Wire nó, và
`app replay` phải đạt lại 100% với tỷ lệ fallback thấp hơn.

## Công cụ CLI

Front door của một CLI là `rails/bin/<name>`: một command được wire bằng `app wire <repo> <unit> --command
<name>` sẽ chạy trong Rails, mọi lần gọi khác sẽ exec bản gốc.

## Trạng thái

```sh
rails-anything app status <repo>     # fallback rate, wired routes, units done
```

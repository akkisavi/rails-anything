---
title: "Từ Python sang Ruby"
description: "Cách các cấu trúc Python ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ Python sang Ruby

Bộ ghi: adapter Python (các hàm được import và gọi; mã cấp cao nhất được chạy). Framework: `analyze` tìm route Flask, FastAPI và Django.

## Cấu trúc

- **Lỗi**: `raise ValueError(...)` -> `raise ArgumentError, "..."`; `KeyError` -> `KeyError`; `IndexError` -> `IndexError`; `TypeError` -> `TypeError`; lớp ngoại lệ riêng của ứng dụng -> `class Name < StandardError` cùng tên.
- **None** -> `nil`; tham số `Optional[T]` mặc định là `nil`. `x or default` chỉ hoạt động giống nhau khi `x` không bao giờ là `0`, `""`, `[]` hoặc `{}`: Python coi chúng là false, Ruby thì không. Dùng `x.presence || default` hoặc kiểm tra tường minh.
- **Giá trị đúng/sai**: `if items:` -> `if items.any?` (hoặc `unless items.empty?`); `if s:` -> `unless s.empty?`; `if n:` -> `unless n.zero?`.
- **Comprehension** -> `map` / `select` / `filter_map` / `each_with_object`; `dict(zip(a, b))` -> `a.zip(b).to_h`; `enumerate` -> `each_with_index`; `sorted(x, key=f)` -> `sort_by` (ổn định ở cả hai); `sum` -> `sum`.
- **Chuỗi**: `len`, cắt lát và chỉ số đếm điểm mã như `String#length`/`[]` của Ruby; `s[a:b]` -> `s[a...b]`; `s[-1]` hoạt động giống nhau; f-string -> nội suy; `str.split()` không đối số -> `split` (cả hai gộp khoảng trắng) nhưng `split(" ")` khác: Python giữ chuỗi rỗng, `split(" ")` của Ruby theo kiểu awk; dùng `split(/ /, -1)`.
- **Dict** giữ thứ tự chèn như hash Ruby. Khóa chuỗi vẫn là chuỗi (`"name"`), không phải symbol, khi đến JSON.
- **Lớp**: dataclass -> `Struct` / `Data.define` hoặc lớp thông thường; `@property` -> phương thức đọc; `__eq__`/`__hash__` -> `==`/`eql?`/`hash`.
- **Django/Flask**: view -> action controller; `request.args` -> `params`; `jsonify(x)` -> `render json: x`; `abort(404)` -> `head :not_found` (hoặc phần thân lỗi gốc); Django ORM -> ActiveRecord (`filter` -> `where`, `exclude` -> `where.not`, `get` -> `find_by!`, `select_related` -> `includes`).

## Điểm dễ mắc lỗi

- **Làm tròn**: `round(2.5) == 2` (số giữa về số chẵn). Ruby `2.5.round == 3`. Dùng `round(half: :even)`. `round(x, 2)` cũng làm tròn số giữa về số chẵn trên giá trị nhị phân: `round(2.675, 2) == 2.67`.
- **Phép chia**: `/` luôn trả về float (`7 / 2 == 3.5`, `4 / 2 == 2.0`); Ruby `7 / 2 == 3`. Dùng `fdiv` hoặc `/ 2.0`. `//` làm tròn xuống: `-7 // 2 == -4` như `-7 / 2` của Ruby.
- **Modulo** lấy dấu số chia ở cả hai ngôn ngữ (`-7 % 2 == 1`): giống nhau.
- **Int và float**: `diff` phân biệt `2` và `2.0`; hàm trả về `x / 2` trả về float ngay cả khi `x` chẵn.
- **Số nguyên lớn** không bao giờ tràn ở cả hai ngôn ngữ: giống nhau.
- **`str.isalpha`/`isdigit`** hỗ trợ Unicode; `/[[:alpha:]]/` của Ruby cũng vậy, `/[a-z]/` thì không.
- **Regex**: `\w`, `\d` của Python khớp chữ cái và chữ số Unicode; của Ruby chỉ ASCII. Dùng `\p{Word}` / `\p{Nd}` hoặc `[[:alnum:]_]` khi bản gốc gặp văn bản ngoài ASCII. `re.match` chỉ neo đầu chuỗi (`\A` trong Ruby); `re.fullmatch` -> `\A...\z`.
- **Sắp xếp các kiểu hỗn hợp** phát sinh `TypeError` trong Python; Ruby phát sinh `ArgumentError`.
- **Đối số mặc định có thể thay đổi** (`def f(x=[])`) chia sẻ trạng thái giữa các lần gọi; chỉ chuyển lỗi này nếu trường hợp đã ghi cho thấy nó.
- **Đồng hồ và ngẫu nhiên**: cố định chúng (truyền thời gian vào), hoặc hỏi người dùng về wildcard.

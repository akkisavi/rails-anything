---
title: "Từ Go sang Ruby"
description: "Cách các cấu trúc Go ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ Go sang Ruby

Bộ ghi: adapter Go đa ngôn ngữ (một driver được tạo cho mỗi hàm, `go build`). Framework: `analyze` tìm route net/http, Gin, Echo, Fiber và chi.

## Cấu trúc

- **Lỗi dưới dạng giá trị**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...` (bộ ghi báo lỗi khác nil được trả về như một ngoại lệ). Lỗi sentinel (`var ErrNotFound = errors.New(...)`) -> `class NotFound < StandardError`. `panic` -> `raise` (RuntimeError).
- **Nhiều giá trị trả về** -> một mảng hoặc `Data.define` nhỏ, trừ khi giá trị thứ hai là lỗi.
- **Giá trị zero**: `int` chưa đặt là `0`, `string` là `""`, slice nil được mã hóa JSON thành `null`, còn slice rỗng thành `[]`. Khớp chính xác JSON đã ghi.
- **Struct** -> `Data.define` / `Struct`; thẻ JSON (`json:"user_id,omitempty"`) quyết định các khóa và việc bỏ giá trị zero: chuyển `omitempty` bằng `compact`/kiểm tra tường minh.
- **Map**: thứ tự duyệt trong Go là ngẫu nhiên; bộ ghi cho thấy thứ tự đã sắp xếp hoặc không ổn định. Sắp xếp trước khi xuất ở những nơi đầu ra gốc đến từ map.
- **Goroutine/channel** -> mã tuần tự hoặc Active Job khi chúng là công việc nền.
- **Handler**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status: :created`. Gin `c.JSON(200, gin.H{...})` -> `render json: {...}`. `http.Error(w, msg, 400)` ghi `msg + "\n"` dưới dạng text/plain: `render plain: "#{msg}\n", status: :bad_request`.
- **database/sql, sqlx, GORM** -> ActiveRecord trên cùng các bảng.

## Điểm dễ mắc lỗi

- **Kiểu số nguyên**: `int32`/`int64`/`uint8` quay vòng khi tràn; Ruby không bao giờ như vậy. Chỉ chuyển hành vi quay vòng khi trường hợp đã ghi gặp nó. Phép chia nguyên làm tròn về 0 (`-7 / 2 == -3`): Ruby làm tròn xuống; dùng `.fdiv(b).truncate`. `%` lấy dấu của số bị chia: `remainder`.
- **Làm tròn**: `math.Round(-2.5) == -3` (số giữa ra xa 0) như `round` của Ruby. `math.RoundToEven` -> `round(half: :even)`. `fmt.Sprintf("%.2f")` -> `format("%.2f")`.
- **Chuỗi là byte**: `len(s)` đếm byte, `s[i]` là một byte, `for i, r := range s` duyệt rune. `length` của Ruby đếm ký tự: dùng `bytesize` / `byteslice` khi bản gốc dùng byte.
- **`strings.Title`, `strings.ToUpper`** hỗ trợ Unicode như `upcase` của Ruby; `strings.Fields` -> `split` (không đối số).
- **Số thực trong JSON**: Go ghi `1` cho float64 chứa 1.0; bản ghi hiển thị nó là int.
- **time.Time** được mã hóa theo RFC 3339 với nano giây: dùng `iso8601(9)` và bỏ các số 0 cuối như Go.

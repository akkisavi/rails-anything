---
title: "Từ Java và Spring Boot sang Ruby"
description: "Cách các cấu trúc Java và Spring Boot ánh xạ sang Ruby và Rails, cùng những điểm dễ gây sai khác trong các trường hợp đã ghi."
---

# Từ Java và Spring Boot sang Ruby

Bộ ghi: adapter Java đa ngôn ngữ (javac + driver được tạo tự động). Có thể ghi các phương thức `public static` và phương thức public của lớp không có trạng thái (không có trường instance, không có đối số constructor, như các helper `@Service`/`@Component` thông thường); annotation Spring được loại bỏ khi ghi, và các jar phụ thuộc trong `target/dependency` (`mvn dependency:copy-dependencies`) được đưa vào classpath. Các lớp có dependency được inject được kiểm tra qua ghi/phát lại ứng dụng.

## Từ Spring sang Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + action controller, `render json:` |
| `@Controller` + template Thymeleaf | action controller + view ERB (frontend.md) |
| `@PathVariable`, `@RequestParam`, `@RequestBody` | `params[:id]`, `params[:q]`, `params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| Ngoại lệ `@ResponseStatus(NOT_FOUND)` / `@ControllerAdvice` | `rescue_from` trong `ApplicationController` với cùng phần thân và trạng thái |
| `@Service` | service object trong `app/services` |
| `@Entity` + `JpaRepository` | model ActiveRecord; truy vấn suy ra (`findByEmail`) -> `find_by(email:)`; `@Query` -> scope / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation (`@NotBlank`, `@Size`, `@Email`) | `validates :x, presence:, length:, format:` |
| Spring Security | trình tạo xác thực Rails + `before_action`; giữ hash bcrypt |
| `application.properties` / `@Value` | `config/*.yml`, credentials, `ENV.fetch` |
| `@Scheduled` | công việc định kỳ Solid Queue (`config/recurring.yml`) |
| Tên trường Jackson (camelCase) | giữ khóa camelCase trong `render json:` (`as_json` với biến đổi khóa hoặc hash tường minh) |

## Cấu trúc

- **Lỗi**: `IllegalArgumentException` -> `ArgumentError`; `IllegalStateException` -> `RuntimeError`; `NoSuchElementException` (`Optional.get`, `orElseThrow`) -> `KeyError` hoặc lỗi riêng của ứng dụng; `NullPointerException` -> `NoMethodError` (chỉ chuyển khi trường hợp đã ghi cho thấy nó).
- **Optional** -> xử lý `nil`; `orElse(d)` -> `|| d` (hoặc `.nil? ? d : x` khi false là một giá trị).
- **Stream**: `stream().filter().map().collect(toList())` -> `select.map`; `Collectors.groupingBy` -> `group_by`; `joining(", ")` -> `join(", ")`; `sorted(comparing(X::y))` -> `sort_by(&:y)`.
- **Record / POJO** -> `Data.define` / `Struct` / lớp thông thường với `attr_reader`.
- **Overload** -> đối số tùy chọn hoặc keyword; kiểm tra trường hợp đã ghi của từng overload.

## Điểm dễ mắc lỗi

- **Tràn số nguyên**: `int` quay vòng tại 2^31 (`Integer.MAX_VALUE + 1` là số âm); `long` tại 2^63. Số nguyên Ruby không bao giờ tràn. Chỉ chuyển hành vi quay vòng (`((x + 2**31) % 2**32) - 2**31`) khi trường hợp đã ghi gặp nó.
- **Chia nguyên** làm tròn về 0 (`-7 / 2 == -3`); Ruby làm tròn xuống (`-4`). Dùng `(a.fdiv(b)).truncate` hoặc `a.quo(b).truncate`. `%` lấy dấu số bị chia: dùng `remainder`.
- **Làm tròn**: `Math.round(-2.5) == -2` (số giữa lên phía +vô cùng); `BigDecimal` với `RoundingMode.HALF_EVEN` -> `round(half: :even)`; `HALF_UP` -> `round(half: :up)`.
- **Tiền BigDecimal** -> `BigDecimal` của Ruby (require "bigdecimal"); không bao giờ dùng Float cho tiền.
- **Chuỗi**: `length()` đếm đơn vị UTF-16 như JS. `String.format("%.2f")` -> `format("%.2f")`. `equals` so với `==`: `==` của Ruby so sánh giá trị.
- **Regex**: `\w` của Java là ASCII trừ khi dùng `UNICODE_CHARACTER_CLASS`: giống Ruby. `matches()` neo toàn bộ chuỗi (`\A...\z`); `find()` thì không.
- Thứ tự duyệt **HashMap** không được quy định; `LinkedHashMap` giữ thứ tự chèn như hash Ruby; `TreeMap` được sắp xếp (`sort.to_h`). Sắp xếp trước khi xuất khi bản gốc dùng `HashMap` và trường hợp đã ghi cho thấy thứ tự.

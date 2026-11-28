---
title: "从 Java 和 Spring Boot 到 Ruby"
description: "Java 和 Spring Boot 的结构如何映射到 Ruby 和 Rails，以及导致录制用例出现差异的陷阱。"
---

# 从 Java 和 Spring Boot 到 Ruby

录制器：多语言 Java 适配器（javac + 生成的驱动程序）。`public static` 方法，以及无状态类（没有实例字段、构造函数没有参数，典型的 `@Service`/`@Component` 辅助类）的 public 方法都可以录制；录制时会去掉 Spring 注解，`target/dependency` 中的依赖 jar（`mvn dependency:copy-dependencies`）会加入 classpath。带有注入依赖的类则通过 app record/replay 进行检查。

## 从 Spring 到 Rails

| Spring | Rails |
|---|---|
| `@RestController` + `@GetMapping("/x/{id}")` | `get "x/:id"` + 控制器 action，`render json:` |
| `@Controller` + Thymeleaf 模板 | 控制器 action + ERB 视图（frontend.md） |
| `@PathVariable`、`@RequestParam`、`@RequestBody` | `params[:id]`、`params[:q]`、`params.expect(...)` / `params.require().permit()` |
| `ResponseEntity.status(201).body(x)` | `render json: x, status: :created` |
| `@ResponseStatus(NOT_FOUND)` 异常 / `@ControllerAdvice` | 在 `ApplicationController` 中使用 `rescue_from`，返回相同的响应体和状态码 |
| `@Service` | `app/services` 中的 service object |
| `@Entity` + `JpaRepository` | ActiveRecord 模型；派生查询（`findByEmail`）-> `find_by(email:)`；`@Query` -> scope / `where` |
| `@Transactional` | `ActiveRecord::Base.transaction do ... end` |
| Bean Validation（`@NotBlank`、`@Size`、`@Email`） | `validates :x, presence:, length:, format:` |
| Spring Security | Rails 认证生成器 + `before_action`；保留 bcrypt 哈希 |
| `application.properties` / `@Value` | `config/*.yml`、credentials、`ENV.fetch` |
| `@Scheduled` | Solid Queue 定时任务（`config/recurring.yml`） |
| Jackson 字段名（camelCase） | 在 `render json:` 中保留 camelCase 键（使用带键名转换的 `as_json`，或显式构造 hash） |

## 语言结构

- **错误**：`IllegalArgumentException` -> `ArgumentError`；`IllegalStateException` -> `RuntimeError`；`NoSuchElementException`（`Optional.get`、`orElseThrow`）-> `KeyError` 或应用自己的错误类；`NullPointerException` -> `NoMethodError`（只有录制的用例体现时才移植）。
- **Optional** -> 处理 `nil`；`orElse(d)` -> `|| d`（当 false 是合法值时用 `.nil? ? d : x`）。
- **Stream**：`stream().filter().map().collect(toList())` -> `select.map`；`Collectors.groupingBy` -> `group_by`；`joining(", ")` -> `join(", ")`；`sorted(comparing(X::y))` -> `sort_by(&:y)`。
- **Record / POJO** -> `Data.define` / `Struct` / 带 `attr_reader` 的普通类。
- **重载** -> 可选参数或关键字参数；检查每个重载对应的录制用例。

## 陷阱

- **整数溢出**：`int` 在 2^31 处回绕（`Integer.MAX_VALUE + 1` 是负数）；`long` 在 2^63 处回绕。Ruby 整数永远不会溢出。只有在录制的用例触及时才移植回绕（`((x + 2**31) % 2**32) - 2**31`）。
- **整数除法**向零截断（`-7 / 2 == -3`）；Ruby 向下取整（`-4`）。使用 `(a.fdiv(b)).truncate` 或 `a.quo(b).truncate`。`%` 的结果符号与被除数相同：使用 `remainder`。
- **舍入**：`Math.round(-2.5) == -2`（.5 向正无穷方向舍入）；使用 `RoundingMode.HALF_EVEN` 的 `BigDecimal` -> `round(half: :even)`；`HALF_UP` -> `round(half: :up)`。
- **用 BigDecimal 表示金额** -> Ruby 的 `BigDecimal`（require "bigdecimal"）；金额绝不要用 Float。
- **字符串**：`length()` 与 JS 一样按 UTF-16 码元计数。`String.format("%.2f")` -> `format("%.2f")`。`equals` 与 `==`：Ruby 的 `==` 比较的是值。
- **正则表达式**：除非使用 `UNICODE_CHARACTER_CLASS`，Java 的 `\w` 只匹配 ASCII：与 Ruby 相同。`matches()` 锚定整个字符串（`\A...\z`）；`find()` 则不会。
- **HashMap** 的遍历顺序是不确定的；`LinkedHashMap` 与 Ruby hash 一样保持插入顺序；`TreeMap` 是有序的（`sort.to_h`）。如果原代码使用 `HashMap`，而录制的用例体现了某种顺序，就在输出前排序。

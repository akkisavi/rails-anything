---
title: "从 Python 到 Ruby"
description: "Python 的结构如何映射到 Ruby 和 Rails，以及导致录制用例出现差异的陷阱。"
---

# 从 Python 到 Ruby

录制器：Python 适配器（导入并调用函数；顶层代码会执行）。框架：`analyze` 能识别 Flask、FastAPI 和 Django 的路由。

## 语言结构

- **错误**：`raise ValueError(...)` -> `raise ArgumentError, "..."`；`KeyError` -> `KeyError`；`IndexError` -> `IndexError`；`TypeError` -> `TypeError`；应用自定义的异常类 -> 同名的 `class Name < StandardError`。
- **None** -> `nil`；`Optional[T]` 参数默认为 `nil`。只有当 `x` 永远不会是 `0`、`""`、`[]` 或 `{}` 时，`x or default` 的行为才相同：Python 把这些值视为假，Ruby 不会。使用 `x.presence || default` 或显式判断。
- **真假值**：`if items:` -> `if items.any?`（或 `unless items.empty?`）；`if s:` -> `unless s.empty?`；`if n:` -> `unless n.zero?`。
- **推导式** -> `map` / `select` / `filter_map` / `each_with_object`；`dict(zip(a, b))` -> `a.zip(b).to_h`；`enumerate` -> `each_with_index`；`sorted(x, key=f)` -> `sort_by`（两者都是稳定排序）；`sum` -> `sum`。
- **字符串**：`len`、切片和索引都按码点计数，与 Ruby 的 `String#length`/`[]` 相同；`s[a:b]` -> `s[a...b]`；`s[-1]` 行为相同；f-string -> 字符串插值；不带参数的 `str.split()` -> `split`（两者都会合并连续空白），但 `split(" ")` 不同：Python 会保留空字符串，Ruby 的 `split(" ")` 是 awk 风格；使用 `split(/ /, -1)`。
- **字典**与 Ruby hash 一样保持插入顺序。字符串键在输出到 JSON 时保持为字符串（`"name"`），而不是 symbol。
- **类**：dataclass -> `Struct` / `Data.define` 或普通类；`@property` -> reader 方法；`__eq__`/`__hash__` -> `==`/`eql?`/`hash`。
- **Django/Flask**：视图 -> 控制器 action；`request.args` -> `params`；`jsonify(x)` -> `render json: x`；`abort(404)` -> `head :not_found`（或原应用的错误响应体）；Django ORM -> ActiveRecord（`filter` -> `where`，`exclude` -> `where.not`，`get` -> `find_by!`，`select_related` -> `includes`）。

## 陷阱

- **舍入**：`round(2.5) == 2`（银行家舍入，.5 取偶）。Ruby 中 `2.5.round == 3`。使用 `round(half: :even)`。`round(x, 2)` 同样对二进制值做取偶舍入：`round(2.675, 2) == 2.67`。
- **除法**：`/` 总是返回 float（`7 / 2 == 3.5`，`4 / 2 == 2.0`）；Ruby 中 `7 / 2 == 3`。使用 `fdiv` 或 `/ 2.0`。`//` 向下取整：`-7 // 2 == -4`，与 Ruby 的 `-7 / 2` 相同。
- **取模**在两种语言中结果符号都与除数相同（`-7 % 2 == 1`）：行为一致。
- **int 与 float**：`diff` 能区分 `2` 和 `2.0`；返回 `x / 2` 的函数即使 `x` 是偶数也会返回 float。
- **大整数**在两种语言中都不会溢出：行为一致。
- **`str.isalpha`/`isdigit`** 支持 Unicode；Ruby 的 `/[[:alpha:]]/` 也支持，`/[a-z]/` 则不支持。
- **正则表达式**：Python 的 `\w`、`\d` 匹配 Unicode 字母和数字；Ruby 的只匹配 ASCII。当原应用处理非 ASCII 文本时，使用 `\p{Word}` / `\p{Nd}` 或 `[[:alnum:]_]`。`re.match` 只锚定开头（Ruby 中的 `\A`）；`re.fullmatch` -> `\A...\z`。
- **对混合类型排序**在 Python 中抛出 `TypeError`；Ruby 抛出 `ArgumentError`。
- **可变默认参数**（`def f(x=[])`）会在多次调用之间共享状态；只有录制的用例体现了这个 bug 时才移植它。
- **时钟和随机数**：把它们固定下来（把时间作为参数传入），或者就通配符问题询问用户。

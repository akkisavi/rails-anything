---
title: "参与贡献"
description: "如何为 Rails Anything 做贡献。"
---

# 参与贡献

欢迎在 [GitHub](https://github.com/akkisavi/rails-anything) 上提交 issue 和 pull request。

提交 pull request 之前：

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **绝不伪造结果。** 不要为不存在的功能硬编码数字或 UI；未完成的内容要标注为“计划中”。
- 修改 gate 的语义需要一个 spec，并在 `docs/decisions.md` 中补充一行说明。
- 添加一种语言需要一个录制器、一个注册表条目和相应的 spec：参见仓库中的 `docs/ADDING_A_LANGUAGE.md`。

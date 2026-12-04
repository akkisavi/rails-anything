---
title: "移植整个应用"
description: "从原应用到独立的 Rails 8 应用，每一步都保持可运行。"
---

# 移植整个应用

目标：一个独立的 Rails 8 应用（Hotwire、Tailwind、daisyUI），实现原应用的全部功能，原应用只作为参考保留。应用在每一步都保持可运行：

1. **确认决策**：移植所依赖的每项决策都与你确定下来，并以 ADR 的形式写入 `rails/port/DECISIONS.md`。
2. 通过 HTTP 或 CLI **录制**整个应用：[录制与回放](/zh/docs/whole-apps/record-replay)。
3. **前门**：由 Rails 接管入口，并代理尚未移植的部分：[前门与接入](/zh/docs/whole-apps/front-door)。
4. **逐个路由移植**，从最低批次开始，每次移植后都进行回放。
5. 当不再有任何回退时进行**提升**：[提升与切换](/zh/docs/whole-apps/lift)。

## 决策

- **形态和范围**：哪些入口，保留所有功能还是去掉没人用的功能，管理后台，API。
- **前端**：用 ERB + Turbo + Stimulus + daisyUI 重建每个页面（默认）；使用哪个主题。
- **等价标准**：JSON 完全一致（默认）；HTML 按可见文本比较（默认）、只比较状态码，或完全一致。
- **数据**：先沿用相同的数据库和表，还是使用新的 schema 并做数据迁移。
- **认证和会话**：密码哈希格式，必须继续可用的 cookie 和 API token。
- **兼容性**：URL、JSON 字段名、状态码、环境变量、上传、webhook、邮件。
- **后台任务和实时功能**：基于 Solid Queue 的 Active Job；Action Cable / Turbo Streams。
- **检查点和切换**：何时停下来等你确认，以及部署目标。

## 移植地图

整个应用的移植不是一次会话能完成的，所以由 `rails/port/MAP.md` 在会话之间传递进度：目标、ADR 索引、每个路由和单元及其状态（`open`、`claimed`、`done`）、待解决的问题，以及不在范围内的内容。`rails-anything app status <repo> --write` 会根据实际测量结果生成 `rails/port/PORT_MAP.md`。

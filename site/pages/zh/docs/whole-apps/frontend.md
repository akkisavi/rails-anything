---
title: "前端"
description: "React、Vue、Angular 和服务端模板如何映射到 ERB、Turbo、Stimulus 和 daisyUI。"
---

# 前端

服务端渲染 HTML；Turbo 让它用起来像 SPA；Stimulus 负责少量交互行为；daisyUI 提供组件。回放按可见文本比较页面，所以要保留每一处内容和每一个流程；标记结构由你决定。

## 配置（front-door 会完成大部分）

- `app/assets/tailwind/application.css`：
  ```css
  @import "tailwindcss";
  @plugin "./daisyui.mjs" { themes: light --default, dark --prefersdark; }
  ```
  `daisyui.mjs` 和 `daisyui-theme.mjs` 放在它旁边（从 daisyUI 的 release 下载；Tailwind 的 standalone CLI 无需 Node 即可加载它们）。编辑视图时运行 `bin/dev`（或 `bin/rails tailwindcss:watch`）。
- 主题：在 layout 中写 `<html data-theme="light">`；主题切换器是一个 Stimulus controller，负责设置 `document.documentElement.dataset.theme` 并把它保存到 cookie 中。
- 布局：使用 daisyUI 的 `navbar`（侧边导航用 `drawer`）放置原应用的链接，`main` 使用 `container mx-auto p-4`，flash 消息使用 `alert alert-success` / `alert-error`。

## 映射

| 原应用 | Rails |
|---|---|
| 页面 / 路由组件（React、Vue、Angular、Svelte、Next.js 页面） | 控制器 action + `app/views/<resource>/<action>.html.erb` |
| 可复用组件（`<ProductCard>`） | Partial `_product_card.html.erb`（如果重复使用且带有逻辑，则改用 ViewComponent） |
| Props | Partial 局部变量：`render "product_card", product: p` |
| 客户端路由链接（`<Link>`、`router.push`） | `link_to` / `button_to`；由 Turbo Drive 实现 SPA 式导航 |
| 仅用于 UI 的状态（展开、标签页、开关）使用 `useState` / `ref` | 带有 `static values` 和 `targets` 的 Stimulus controller |
| 先请求再渲染（`useEffect(fetch)`、SWR、React Query） | 在服务端渲染；懒加载的部分放在 `<turbo-frame src=... loading="lazy">` 中 |
| 客户端提交的表单 + JSON API | `form_with model:`；出错时用 `status: :unprocessable_entity` 重新渲染 |
| 乐观更新 / 实时列表 | Turbo Stream 响应（`turbo_stream.append/replace/remove`） |
| WebSocket / 轮询更新 | `turbo_stream_from @room` + 在模型上使用 `broadcasts_to`（Action Cable） |
| 弹窗 | daisyUI `modal`（`<dialog>`），由 Stimulus controller 打开，内容放在 `turbo-frame id="modal"` 中 |
| 无限滚动 / “加载更多” | 带有 `loading="lazy"` 的 Turbo Frame 加载下一页 |
| 带防抖的输入即搜索 | 在 300 ms 后提交表单的 Stimulus controller；结果放在 Turbo Frame 中 |
| 客户端校验（zod、yup） | ActiveModel 校验，HTML5 `required`/`pattern`；daisyUI `validator` 类 |
| CSS modules / styled-components / Bootstrap 类名 | Tailwind 工具类 + daisyUI 组件 |
| 全局状态管理（Redux、Pinia、Context） | 服务端就是 store；用户级状态放在 session 中；跨 controller 的 UI 用 Stimulus outlets |
| i18n 字符串 | `config/locales/*.yml` + `t(".key")` |
| 服务端模板（Jinja、Thymeleaf、Blade、EJS、Razor、Go 模板） | ERB：`{{ x }}` -> `<%= x %>`，`{% for %}` -> `<% each do %>`，block/section -> `content_for` / `yield`，include -> partial |

## 常用的 daisyUI 组件

`btn`（`btn-primary`、`btn-ghost`、`btn-sm`）、`card`（`card-body`、`card-title`、`card-actions`）、`navbar`、`menu`、`drawer`、`table`（`table-zebra`）、`badge`、`alert`、`modal`、`tabs`、`dropdown`、搭配 `fieldset` + `label` 的 `input`/`select`/`textarea`（daisyUI 5）、用于按钮组和分页的 `join`、用于仪表盘的 `stat`、用于向导的 `steps`、用于 flash 的 `toast`，以及用于懒加载 frame 的 `skeleton` 和 `loading`。

## 规则

- URL、页面标题（`content_for :title`）、标题、标签、按钮文字、表格列和空状态都要与原应用相同：回放会检查文本。
- 除非 ADR 另有规定，表单要提交到相同的路径并使用相同的字段名；保留 `name` 属性，这样录制的 POST 用例仍然有效。
- 原应用首次加载时显示的所有内容都要在服务端渲染；只有在原应用中本来就是懒加载的部分才改为懒加载 frame。
- 无障碍：使用真正的 `<button>`/`<a>` 和 `<label for>`，在 Turbo Stream 目标上加 `aria-live`，并把焦点移入弹窗。只要使用正确的元素，daisyUI 组件就是无障碍的。
- 不使用内联 `<script>`。交互行为放在 `app/javascript/controllers/*_controller.js` 中（`bin/rails generate stimulus name`），通过 importmap 引入。
- 为每个带有 JavaScript 交互行为的流程编写系统测试（`bin/rails generate system_test`）。

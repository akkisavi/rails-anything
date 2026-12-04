---
title: "移植完整應用程式"
description: "從原版應用程式到獨立的 Rails 8 應用程式，每一步都能正常運作。"
---

# 移植完整應用程式

目標：一個獨立的 Rails 8 應用程式（Hotwire、Tailwind、daisyUI），做的事情和原版一樣，原版只保留作為參考。應用程式在每一步都能正常執行：

1. **確認決策**：移植所依賴的每項決策都會和你一起確認，並以 ADR 的形式寫進 `rails/port/DECISIONS.md`。
2. 透過 HTTP 或 CLI **錄製**整個應用程式：[錄製與重播](/zh-tw/docs/whole-apps/record-replay)。
3. **Front door**：由 Rails 掌管進入點，並代理尚未移植的部分：[Front door 與 wire](/zh-tw/docs/whole-apps/front-door)。
4. **逐一移植路由**，從最低的波次開始，每次移植後都要重播。
5. 不再有任何回退時進行 **Lift**：[Lift 與切換](/zh-tw/docs/whole-apps/lift)。

## 決策

- **形態與範圍**：要包含哪些進入點、保留所有功能還是移除已不用的功能、管理後台、API。
- **前端**：把每個頁面重建為 ERB + Turbo + Stimulus + daisyUI（預設）；使用哪個主題。
- **等價標準**：JSON 完全一致（預設）；HTML 依可見文字（預設）、只比對狀態碼，或完全一致。
- **資料**：先沿用相同的資料庫與資料表，或是採用新的 schema 並進行資料遷移。
- **驗證與 session**：密碼雜湊格式、必須持續有效的 cookie 與 API token。
- **相容性**：URL、JSON 欄位名稱、狀態碼、環境變數、上傳、webhook、電子郵件。
- **背景工作與即時功能**：在 Solid Queue 上執行 Active Job；Action Cable / Turbo Streams。
- **檢查點與切換**：何時停下來等你同意，以及部署目標。

## 對照表

完整應用程式的移植不會在一個 session 內完成，所以由 `rails/port/MAP.md` 在 session 之間延續進度：目標、ADR 索引、每個路由與單元及其狀態（`open`、`claimed`、`done`）、尚未解決的問題，以及不在範圍內的項目。`rails-anything app status <repo> --write` 會根據實際量測的結果產生 `rails/port/PORT_MAP.md`。

---
title: "什麼是 Rails Anything"
description: "把應用程式一次一個部分地遷移到 Ruby on Rails，每一步都與原版比對驗證。"
---

# 什麼是 Rails Anything

Rails Anything 會把以 TypeScript、JavaScript、Python、Go、Java/Spring Boot、Kotlin、C#、PHP、Rust 或 Swift 撰寫的應用程式，遷移到搭配 Hotwire（Turbo + Stimulus）、Tailwind CSS 與 daisyUI 的 **Ruby on Rails 8**。它一次處理一個部分，並證明每個部分的行為都與原版相同。

Ruby 程式碼由你的程式設計代理撰寫。Rails Anything 提供它標準答案：規格是原版**錄製下來的行為**，而不是原版的測試，也不是任何人對程式碼的解讀。

## 它會做什麼，不會做什麼

Rails Anything 不翻譯程式碼。它提供的是代理猜不到的東西：

- **計畫**：`analyze` 會依波次列出語言、框架、路由、模板與函式，列出每個相依套件與其對應的 Rails 方案，以及需要和你確認的決策；
- **錄製**：`record` 會用產生的輸入與給定的輸入執行原版的函式，`app record` 則會儲存每個 HTTP 請求（或 CLI 呼叫）的回應，包含副作用；
- **持續運作的應用程式**：front door 把 Rails 放在原版前面，並代理所有 Rails 尚未接手的路由，讓應用程式在整個過程中都能正常運作；
- **判定結果**：`diff` 與 `app replay` 會把 Rails 移植版與錄製內容比對，只有 `gate` 通過時，該部分才算完成。

## 怎樣才算完成

看的是行為，不是你的測試。當 `gate` 通過時，一個部分才算完成：每個錄製案例都一致，而且以下檢查全部通過：錄製內容是否被修改、是否有 stub、是否把錄下的答案直接貼進移植版、是否有未錄製的錯誤路徑、測試是否比之前少，以及 rubocop 與 brakeman。你自己的 `bin/rails test` 也會一併執行。

## 檔案放在哪裡

它寫出的所有東西都放在 `<repo>/rails/`：Rails 應用程式，以及 `rails/port/`，裡面有計畫、決策、詞彙表、規則、錄製案例與移植對照表。原版永遠不會被修改。

## 下一步

- [快速入門](/zh-tw/docs/introduction/quick-start)
- [工作循環](/zh-tw/docs/concepts/the-loop)
- [移植完整應用程式](/zh-tw/docs/whole-apps/overview)

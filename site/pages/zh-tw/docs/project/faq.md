---
title: "常見問題"
description: "關於 Rails Anything 的常見問題。"
---

# 常見問題

## 它會翻譯我的程式碼嗎？

不會。Ruby 程式碼由你的程式設計代理撰寫。Rails Anything 會錄下原版的行為，讓應用程式在 Rails front door 後方持續運作，並告訴你每個部分何時與原版一致。

## 它會修改原版嗎？

不會。它寫出的所有東西都放在 `<repo>/rails/`。`--from-tests` 會在你的測試執行期間對某個原始檔插樁，之後再逐位元組還原。

## 在我的應用程式上執行安全嗎？

錄製時會執行原版的真實程式碼。請在副本上操作，並使用測試資料庫（`--db-reset`）。絕對不要讓它連到正式環境的資料。

## 為什麼是 Rails、Hotwire 與 daisyUI？

它們是預設的目標技術堆疊：由伺服器渲染的 HTML，搭配 Turbo 與 Stimulus，並以 Tailwind 與 daisyUI 設計樣式。你可以在 ADR 中選擇其他方案。

## 這個點子是從哪裡來的？

Rails Anything 的靈感來自 Erkam Yaman 的 [rust-anything](https://github.com/erkamyaman/rust-anything)，它用同樣的方式把應用程式遷移到 Rust。如果你要把程式碼移到 Rust，請使用它。

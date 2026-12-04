---
title: "Bridge"
description: "元のアプリの関数 1 つについて Ruby のスケルトンを生成します。"
---

# Bridge

```sh
rails-anything bridge <repo> <unit-id>
```

ユニットとは元のアプリの関数のことです。価格ルール、パーサー、バリデーター、フォーマッターなどです。
`bridge` は Ruby のスケルトンを `rails/app/services/<module>.rb` に書き出し (モジュールメソッド、
またはステートレスなサービスオブジェクトならクラス)、次のタスクを `rails/port/TASK.md` に書き出します。

`bridge` が既存のメソッドを上書きすることはありません。

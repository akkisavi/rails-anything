---
title: "コントリビュート"
description: "Rails Anything へのコントリビュート方法。"
---

# コントリビュート

Issue と pull request は [GitHub](https://github.com/akkisavi/rails-anything) で歓迎しています。

pull request を出す前に、次を実行してください。

```sh
bundle exec rspec          # all green
bundle exec rubocop        # no offenses
bundle exec brakeman -q    # no new warnings
```

- **結果を偽らないこと。** 存在しない機能について、数値をハードコードしたり UI を作ったりしないでください。
  未完成のものには「planned」とラベルを付けてください。
- gate の意味を変える場合は、spec と `docs/decisions.md` への 1 行の追記が必要です。
- 言語を追加する場合は、レコーダー、レジストリのエントリー、spec が必要です。リポジトリ内の
  `docs/ADDING_A_LANGUAGE.md` を参照してください。

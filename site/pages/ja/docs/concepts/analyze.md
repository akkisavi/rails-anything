---
title: "Analyze"
description: "移行を計画します: ルート、テンプレート、ウェーブ単位の関数、依存関係、決定事項。"
---

# Analyze

```sh
rails-anything analyze <repo>          # for people: rails/port/PLAN.md
rails-anything analyze <repo> --json   # for agents: schema rails-anything/analyze@1
```

`analyze` はレポートを出すだけです。通常のコマンドなので、レポートにトークンはかかりません。
次の内容を一覧にします。

- リポジトリから検出した言語とフレームワーク。
- [ウェーブ](/ja/docs/concepts/the-loop#%E3%82%A6%E3%82%A7%E3%83%BC%E3%83%96) 単位にまとめたルート、テンプレート、関数と、
  `start_here` のユニット。
- すべての依存関係と対応する Rails の代替。代替がないものは `rails: null`。
- ユニットごとのリスクとその `file:line`。
- あなたと決めるべき事項と、それぞれの推奨案。

Rails に代替のない依存関係を、黙って自前で実装することはありません。一次情報をもとに調査し、
フラグを立てます。

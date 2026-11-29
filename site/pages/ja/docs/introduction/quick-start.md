---
title: "クイックスタート"
description: "Ruby Anything をインストールし、コーディングエージェントに登録して、移行を始めます。"
---

# クイックスタート

## エージェントに任せる

次の内容を Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Windsurf、GitHub Copilot、Cline のいずれかに貼り付けます。

```text
Install Ruby Anything with npm i -g ruby-anything, then run ruby-anything setup. Run ruby-anything go -- <command that starts this app> and finish the port until ruby-anything gate --app passes.
```

エージェントは Ruby Anything のスキルを読み込み、移植に必要な決定事項をあなたに質問し、
あなたが選んだチェックポイントで停止します。

## 自分で実行する

```sh
npm install -g ruby-anything
ruby-anything setup           # adds it to Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and Cline
ruby-anything doctor          # checks Ruby, Rails and the runtimes your original needs
```

> **警告。** 記録は元のアプリの実際のコードを実行します。コピー上で、テスト用データベースを使って
> 作業してください (`--db-reset "<command>"`)。本番データには絶対に向けないでください。

## 唯一のコマンド: `go`

```sh
ruby-anything go                       # 1st run: analyze -> rails/port/PLAN.md + TASK.md
ruby-anything go -- python3 app.py     # once DECISIONS.md has ADRs: record, build the front door, replay
ruby-anything go                       # every later run: replay, fallback rate, next route -> TASK.md
```

実行するたびに移行が次の段階へ進み、`rails/port/TASK.md` が書き出されます。書かれている内容を実行し
(またはエージェントに任せ)、もう一度 `go` を実行します。詳しくは [ループ](/ja/docs/concepts/the-loop) を参照してください。

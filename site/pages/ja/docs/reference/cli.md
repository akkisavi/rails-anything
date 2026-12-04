---
title: "CLI"
description: "rails-anything のすべてのコマンド。"
---

# CLI

| コマンド | 内容 |
|---|---|
| `rails-anything go [-- <start command>]` | 移行を次の段階へ進め、`rails/port/TASK.md` を書き出す |
| `rails-anything status [<repo>] [--json]` | 移行がどこで止まったか: 段階、次のステップ、未完了のユニット (読み取り専用。新しいセッションで最初に実行) |
| `rails-anything analyze <repo>` | 計画: ルート、テンプレート、ウェーブ単位の関数、依存関係、決定事項 |
| `rails-anything bridge <repo> <unit>` | 関数 1 つ分の Ruby スケルトンを `app/services` に作る |
| `rails-anything record <repo> <unit>` | 元の関数をエッジケース、`--inputs`、`--from-tests -- <test cmd>`、`--pin-clock` で記録する |
| `rails-anything diff <repo> <unit>` | ケースを Ruby 移植版に対してリプレイする (N/N でなければならない) |
| `rails-anything gate <repo> <unit> \| --all \| --app` | 完了とは gate を通過すること |
| `rails-anything rules <repo> [--add "<rule>"]` | あなたが修正した動作を、以降のすべての部分で守る |
| `rails-anything drift <repo>` | 記録後に元のアプリが変わったかを確認する |
| `rails-anything app record <repo> --http -- <start command>` | 元のアプリ全体を HTTP 経由で記録する (副作用には `--effect-env`、`--db-dump`) |
| `rails-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI ツールを記録する |
| `rails-anything app front-door <repo>` | 未移植のルートをプロキシする Rails アプリ |
| `rails-anything app wire <repo> <unit> --route "GET /path/:id"` | ルートを Rails に引き渡す (CLI には `--command <name>`) |
| `rails-anything app replay <repo>` | すべての HTTP ケースを Rails 経由でリプレイする (`--original`、`--case`) |
| `rails-anything app status <repo>` | フォールバック率、wire 済みのルート、完了したユニット |
| `rails-anything app lift <repo>` | フォールバックがなくなったらプロキシを取り除く |
| `rails-anything setup \| doctor \| mcp` | エージェント向けのインストール、ランタイムの確認、MCP サーバー |

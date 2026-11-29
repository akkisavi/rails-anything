---
title: "CLI"
description: "ruby-anything のすべてのコマンド。"
---

# CLI

| コマンド | 内容 |
|---|---|
| `ruby-anything go [-- <start command>]` | 移行を次の段階へ進め、`rails/port/TASK.md` を書き出す |
| `ruby-anything status [<repo>] [--json]` | 移行がどこで止まったか: 段階、次のステップ、未完了のユニット (読み取り専用。新しいセッションで最初に実行) |
| `ruby-anything analyze <repo>` | 計画: ルート、テンプレート、ウェーブ単位の関数、依存関係、決定事項 |
| `ruby-anything bridge <repo> <unit>` | 関数 1 つ分の Ruby スケルトンを `app/services` に作る |
| `ruby-anything record <repo> <unit>` | 元の関数をエッジケース、`--inputs`、`--from-tests -- <test cmd>`、`--pin-clock` で記録する |
| `ruby-anything diff <repo> <unit>` | ケースを Ruby 移植版に対してリプレイする (N/N でなければならない) |
| `ruby-anything gate <repo> <unit> \| --all \| --app` | 完了とは gate を通過すること |
| `ruby-anything rules <repo> [--add "<rule>"]` | あなたが修正した動作を、以降のすべての部分で守る |
| `ruby-anything drift <repo>` | 記録後に元のアプリが変わったかを確認する |
| `ruby-anything app record <repo> --http -- <start command>` | 元のアプリ全体を HTTP 経由で記録する (副作用には `--effect-env`、`--db-dump`) |
| `ruby-anything app record <repo> --cli --inputs cli.jsonl -- <command>` | CLI ツールを記録する |
| `ruby-anything app front-door <repo>` | 未移植のルートをプロキシする Rails アプリ |
| `ruby-anything app wire <repo> <unit> --route "GET /path/:id"` | ルートを Rails に引き渡す (CLI には `--command <name>`) |
| `ruby-anything app replay <repo>` | すべての HTTP ケースを Rails 経由でリプレイする (`--original`、`--case`) |
| `ruby-anything app status <repo>` | フォールバック率、wire 済みのルート、完了したユニット |
| `ruby-anything app lift <repo>` | フォールバックがなくなったらプロキシを取り除く |
| `ruby-anything setup \| doctor \| mcp` | エージェント向けのインストール、ランタイムの確認、MCP サーバー |

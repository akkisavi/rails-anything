---
title: "エージェントの設定"
description: "Rails Anything のスキルと MCP サーバーを Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Windsurf、GitHub Copilot、Cline に追加します。"
---

# エージェントの設定

```sh
rails-anything setup
```

`setup` はスキルと MCP サーバーを **Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Windsurf、GitHub Copilot、Cline** に追加します。
追加後はエージェントを再起動して、読み込ませてください。

## その他の MCP クライアント

サーバーを自分で起動します。

```sh
rails-anything mcp
```

すべてのステップがツールとして公開されます。詳しくは [MCP ツール](/ja/docs/reference/mcp-tools) を参照してください。

## Claude Code プラグインとして使う

```sh
claude plugin marketplace add akkisavi/rails-anything
claude plugin install rails-anything@rails-anything
```

## スキルが行うこと

スキルは決定事項 (データベース、認証、同等性の基準、切り替え) についてあなたに詳しく質問し、
それを ADR として書き残します。あなたが選んだチェックポイントで停止し、3 回試しても一致するケースが
増えないときは停止して質問します。あなたが加えた修正はルールになり、以降のすべての部分で守られます
(`rails-anything rules --add`)。

---
title: "インストール"
description: "npm から rails-anything CLI をインストールします。"
---

# インストール

```sh
npm install -g rails-anything
```

これで `rails-anything` コマンドがインストールされます。CLI、MCP サーバー (`rails-anything mcp`)、
エージェント用スキルが含まれます。

## 動作要件

- CLI を実行するための **Node.js**。
- 移植先の **Ruby と Rails 8** (7.2 でも動作します)。`rails-anything doctor` で両方を確認できます。
- **元のアプリ自身のランタイム**: Python、Node、Go、JDK、.NET、PHP、Rust、Swift のうち、
  アプリの実行に必要なもの。記録時に元のアプリを実行するためです。

次に、エージェントに登録します: [エージェントの設定](/ja/docs/introduction/agents)。

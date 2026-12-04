---
title: "リフトと切り替え"
description: "フォールバックがなくなったらプロキシを取り除き、切り替えます。"
---

# リフトと切り替え

フォールバック率が 0 になり、すべてのユニットが `gate` を通過したら、次を実行します。

```sh
rails-anything gate <repo> --app        # units, bin/rails test, rubocop, brakeman, replay
rails-anything app lift <repo>          # refuses until nothing falls back; replays Rails alone; removes the proxy
```

残るのは純粋な Rails アプリです。

## リフトの後

Rails アプリは、もう元のアプリの構造をなぞる必要はありません。続けて構造を整える作業 (RESTful な
リソース、concerns、フォームオブジェクト、元のアプリがポーリングしていた箇所の Turbo Streams) を
行えます。変更は 1 つずつ行い、そのたびにリプレイが通ることを確認します。

## 切り替え

切り替えのタイミングはあなたが決めます。元のアプリの開発が続いている間は、`app replay`、
`bin/rails test`、`drift` を CI で実行し続けてください。あなたにしかできないステップ (DNS、
シークレット、本番デプロイ、元のアプリの廃止) については、エージェントが `rails/port/cutover.sh` を
書き出します。これはステップを 1 つずつ案内し、各ステップで元に戻す方法を示す対話型スクリプトです。

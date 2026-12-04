---
title: "Gate"
description: "完了とは gate を通過することです。"
---

# Gate

```sh
rails-anything gate <repo> <unit-id>       # one unit
rails-anything gate <repo> --all           # every bridged unit
rails-anything gate <repo> --app           # the whole app: units, bin/rails test, rubocop, brakeman, replay
```

## ユニットの gate がチェックすること

- ユニットが記録済みで、記録が手つかずであること (`cases.jsonl` を編集すると失敗します)。
- 記録が新しいこと (元のアプリが変わったら、記録し直してください)。
- Ruby の構文が正しく、メソッドが定義されていること。
- `NotImplementedError` / `TODO` のスタブやデバッガー呼び出しがないこと。
- 結果が計算されていること: 記録済みの応答をコードに書き込むと失敗します。
- 移植版の行数が元のアプリの 3 倍 + 50 行以内であること。
- 元のアプリにあるすべての `raise` / `throw` に、記録済みのケースが到達していること (gate が
  指摘したら `record --inputs` でケースを追加してください)。
- テストとアサーションの数が、前回 gate を通過したときより減っていないこと。
- rubocop の指摘がないこと。
- 記録したすべてのケースが一致すること。

失敗した各チェックには `fix` が付いています。まずそれを実行してください。

## CI で使う

同梱の GitHub Action は、すべての pull request で `gate` を実行します。[CI](/ja/docs/reference/ci) を参照してください。

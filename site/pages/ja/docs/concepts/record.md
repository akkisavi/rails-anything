---
title: "Record"
description: "元の関数が返す値、送出する例外、出力する内容を記録します。"
---

# Record

```sh
rails-anything record <repo> <unit-id>                         # generated edge cases
rails-anything record <repo> <unit-id> --inputs real.jsonl     # {"fn": name, "args": [...]} per line
rails-anything record <repo> <unit-id> --from-tests -- pytest  # or: npx jest, npx vitest run, node --test
rails-anything record <repo> <unit-id> --pin-clock             # time and dates read 2026-01-01T00:00:00Z
```

`record` は生成した入力と与えた入力で元のアプリを実行し、各呼び出しが返す値、送出する例外、
出力する内容を `rails/port/cases/*.jsonl` に保存します。これらのケースが、移植版が一致すべき仕様です。

## テストをケースにする

`--from-tests -- <test command>` は関数を計装した状態で元のアプリのテストスイートを実行し
(Python、TypeScript、JavaScript)、そこで行われた異なる呼び出しがそれぞれケースとなって、
生成されたケースと並びます (それだけにしたい場合は `--no-generate`)。ソースファイルは実行後に
バイト単位で元に戻されます。クラッシュした場合も同様です。

## 時計

関数が時計を読む場合 (`datetime.now`、`Date.now`、`time.time`、`date.today`) は、`--pin-clock` を
付けて記録します。元のアプリには 2026-01-01T00:00:00Z が見え、`diff` は `Time.now`、`Date.today`、
`DateTime.now` を同じ時刻に固定して移植版を実行します。

乱数は言語をまたいで一致させられません。代わりに、乱数の値を引数にしてください (または乱数生成器を注入してください)。

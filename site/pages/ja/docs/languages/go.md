---
title: "Go から Ruby へ"
description: "Go の構文が Ruby と Rails にどう対応するか、そして記録済みケースとの食い違いを生む落とし穴。"
---

# Go から Ruby へ

レコーダー: polyglot Go アダプター (関数ごとにドライバーを生成し、`go build` します)。フレームワーク:
net/http、Gin、Echo、Fiber、chi のルートは `analyze` が検出します。

## 構文の対応

- **値としてのエラー**: `return 0, fmt.Errorf("bad input %q", s)` -> `raise ArgumentError, ...`
  (レコーダーは nil でないエラーが返されると raise として報告します)。センチネルエラー (`var ErrNotFound =
  errors.New(...)`) -> `class NotFound < StandardError`。`panic` -> `raise` (RuntimeError)。
- **複数の戻り値** -> 配列か小さな `Data.define`。ただし 2 つ目の値がエラーの場合は除きます。
- **ゼロ値**: 未設定の `int` は `0`、`string` は `""` です。nil スライスは JSON の `null` に、空スライスは
  `[]` にマーシャルされます。記録された JSON と完全に一致させてください。
- **構造体** -> `Data.define` / `Struct`。JSON タグ (`json:"user_id,omitempty"`) がキーと、ゼロ値を
  省くかどうかを決めます。`omitempty` は `compact` や明示的なチェックで移植します。
- **マップ**: Go ではイテレーション順がランダムです。レコーダーにはソート済みか、ばらついた順序で
  現れます。元のアプリの出力がマップから来ている箇所では、出力前にソートしてください。
- **goroutine/channel** -> 逐次的なコード。バックグラウンド処理だった場合は Active Job。
- **ハンドラー**: `w.WriteHeader(201); json.NewEncoder(w).Encode(x)` -> `render json: x, status:
  :created`。Gin の `c.JSON(200, gin.H{...})` -> `render json: {...}`。`http.Error(w, msg, 400)` は
  `msg + "\n"` を text/plain で書き出します: `render plain: "#{msg}\n", status: :bad_request`。
- **database/sql、sqlx、GORM** -> 同じテーブルを使う ActiveRecord。

## 落とし穴

- **整数型**: `int32`/`int64`/`uint8` はオーバーフローすると循環しますが、Ruby では決して起きません。
  循環は記録済みケースが到達する箇所だけで移植します。整数の除算は 0 方向へ切り捨てます (`-7 / 2 == -3`)
  が、Ruby は floor です。`.fdiv(b).truncate` を使ってください。`%` は被除数の符号を取ります: `remainder`。
- **丸め**: `math.Round(-2.5) == -3` (0 から遠い方向へ丸める) は Ruby の `round` と同じです。
  `math.RoundToEven` -> `round(half: :even)`。`fmt.Sprintf("%.2f")` -> `format("%.2f")`。
- **文字列はバイト列**: `len(s)` はバイト数を数え、`s[i]` はバイトで、`for i, r := range s` は rune を
  たどります。Ruby の `length` は文字数を数えます。元のアプリがバイトを使う箇所では `bytesize` /
  `byteslice` を使ってください。
- **`strings.Title`、`strings.ToUpper`** は Ruby の `upcase` と同じく Unicode を考慮します。`strings.Fields`
  -> `split` (引数なし)。
- **JSON の float**: Go は 1.0 を持つ float64 を `1` と書き出します。記録には int として現れます。
- **time.Time** はナノ秒付きの RFC 3339 としてマーシャルされます: `iso8601(9)` を使い、Go と同じく末尾の
  ゼロを取り除きます。
